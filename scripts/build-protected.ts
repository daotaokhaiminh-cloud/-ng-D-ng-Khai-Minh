import fs from 'fs';
import path from 'path';
import {transformSync} from 'esbuild';
import JavaScriptObfuscator from 'javascript-obfuscator';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const MARKUP_PATH = path.join(ROOT_DIR, 'private', 'shell-markup.html');
const APP_JS_PATH = path.join(ROOT_DIR, 'private', 'shell-app.js');

export const TOOL_SHIELD_SNIPPET =
  `<script>(function(){'use strict';` +
  `var E=function(t){return!!(t&&t.closest&&t.closest('input,textarea,select,[contenteditable]'))};` +
  `document.addEventListener('contextmenu',function(e){if(!E(e.target))e.preventDefault()},true);` +
  `document.addEventListener('keydown',function(e){var k=(e.key||'').toUpperCase(),m=e.ctrlKey||e.metaKey;` +
  `if(e.key==='F12'||e.keyCode===123||(m&&e.shiftKey&&(k==='I'||k==='J'||k==='C'||k==='K'))||(m&&(k==='U'||k==='S'))){e.preventDefault();e.stopPropagation();return false}},true);` +
  `try{var n=function(){};['log','debug','info','warn','table','dir','trace'].forEach(function(k){if(console&&console[k])console[k]=n})}catch(e){}` +
  `setInterval(function(){var t0=performance.now();(function(){}).constructor('debugger')();if(performance.now()-t0>160){try{var o=location.origin&&location.origin!=='null'?location.origin:'*';window.parent.postMessage({kmSec:1},o)}catch(e){}try{document.documentElement.innerHTML=''}catch(e){}}},2600);` +
  `})();</script>`;

export function obfuscateClientScript(rawJs: string): string {
  const minified = transformSync(rawJs, {
    loader: 'js',
    minify: true,
    legalComments: 'none',
    charset: 'utf8',
    target: 'es2020',
  }).code;

  const obfuscated = JavaScriptObfuscator.obfuscate(minified, {
    compact: true,
    controlFlowFlattening: false,
    deadCodeInjection: false,
    debugProtection: false,
    disableConsoleOutput: false,
    identifierNamesGenerator: 'hexadecimal',
    log: false,
    numbersToExpressions: false,
    renameGlobals: false,
    selfDefending: true,
    simplify: true,
    splitStrings: true,
    splitStringsChunkLength: 18,
    stringArray: true,
    stringArrayCallsTransform: true,
    stringArrayCallsTransformThreshold: 0.75,
    stringArrayEncoding: ['rc4'],
    stringArrayIndexShift: true,
    stringArrayRotate: true,
    stringArrayShuffle: true,
    stringArrayWrappersCount: 1,
    stringArrayWrappersChainedCalls: false,
    stringArrayWrappersParametersMaxCount: 2,
    stringArrayWrappersType: 'variable',
    stringArrayThreshold: 0.85,
    transformObjectKeys: false,
    unicodeEscapeSequence: false,
  });

  return obfuscated.getObfuscatedCode();
}

export function buildProtectedShellHtml(): string {
  const markup = fs.readFileSync(MARKUP_PATH, 'utf8');
  const rawJs = fs.readFileSync(APP_JS_PATH, 'utf8');
  const hardenedJs = obfuscateClientScript(rawJs).replace(/<\/script>/gi, '<\\/script>');
  return `${markup}\n<script>${hardenedJs}</script>\n</body>\n</html>\n`;
}

export function hardenToolHtml(rawToolHtml: string): string {
  const minifiedScripts = rawToolHtml.replace(
    /<script(?:\s+type=["']text\/javascript["'])?>([\s\S]*?)<\/script>/gi,
    (fullMatch, code: string) => {
      const trimmed = code.trim();
      if (!trimmed) {
        return fullMatch;
      }
      try {
        const min = transformSync(trimmed, {
          loader: 'js',
          minify: true,
          legalComments: 'none',
          charset: 'utf8',
          target: 'es2020',
        }).code.replace(/<\/script>/gi, '<\\/script>');
        return `<script>${min}</script>`;
      } catch {
        return fullMatch;
      }
    },
  );

  if (/<head[^>]*>/i.test(minifiedScripts)) {
    return minifiedScripts.replace(/<head[^>]*>/i, (m) => `${m}${TOOL_SHIELD_SNIPPET}`);
  }
  return `${TOOL_SHIELD_SNIPPET}${minifiedScripts}`;
}
