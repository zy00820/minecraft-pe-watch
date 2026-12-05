#!/usr/bin/env node
/* eslint-disable no-debugger */

/*
 * Copyright (C) 2017, blueosjs.org. All rights reserved.
 */

// import { createRequire } from 'node:module'

// eslint-disable-next-line import/order
// import whyIsNodeRunning from 'why-is-node-running'
// eslint-disable-next-line node/no-extraneous-import
import 'trace-unhandled/register.js'
import path from 'node:path'
import fs from 'node:fs'
import util from 'node:util'
import { fileURLToPath } from 'node:url'
import { program } from 'commander'
import chalk from 'chalk'

// setTimeout(() => {
//   whyIsNodeRunning()
// }, 1000);
// 禁用 vite cjs 警告
process.env.VITE_CJS_IGNORE_WARNING = true

// 因为在vscode插件进程中不能使用 import，所以都使用 ../dist/index.cjs
const { colorconsole, compile, initNdk, initNativeApp } = (await import('../dist/index.cjs')).default
// const require = createRequire(import.meta.url)
const __dirname = fileURLToPath(new URL('.', import.meta.url))

let packageJson = {
  version: '0.0.1',
}

const readFile = util.promisify(fs.readFile)
try {
  packageJson = JSON.parse((await readFile(path.resolve(__dirname, '../package.json'))).toString())
} catch (error) {
  colorconsole.error('read packageJson error.')
}

program.version(packageJson.version, '-v, --version')
// .usage('<command> [options]')

// program
//   .command('init <app-name>')
//   .option('--watch', 'init watch project')
//   .option('--watchface', 'init watchface project')
//   .description('create a new project.')
//   .action((name, options) => {
//     const generate = require('../lib/commands/init').default
//     generate(name, options)
//   })

program
  .command('build')
  .description('build the project')
  .option('--public-components', 'build public components')
  .option('--debug', 'debug build')
  .option('--copy-preview-image', 'copy preview image')
  .option('-f, --force', 'disable cache')
  .option('--jerry', 'generate jerry snapshot')
  .option('--install', 'install rpk after build')
  .option('--check-image-size', 'check image size')
  .option('--device-type <page-path>', 'set device type')
  .option('--assets-include <<pattern>>', 'set assets include pattern')
  .option('--dpi <dpi>', 'set device resolution density (DPI)')
  .option('--other-variables <variables>', 'set additional variables in the format "key1=value1&key2=value2"')
  .option('--compile-page <page-path>', 'set page path')
  .option('--remote-url <remote-url>', 'set remote url', '172.25.40.123:5555')
  .option('--cjb', 'generate cjb files')
  .option(
    '--enable-snapshot [value]',
    'enable snapshot/svd/vug/vru (default: true for watch, false for phone/foldable)',
  )
  .option('--rpk-path <rpk-path>', 'set rpk path', 'dev')

  .action(async (options) => {
    // { force: true, copyPreviewImage: true, publicComponents: true }
    // ponytail: undefined = auto-detect by device type; only 'false' disables
    if (options.enableSnapshot === 'false') options.enableSnapshot = false
    else if (options.enableSnapshot !== undefined) options.enableSnapshot = true
    options.command = 'build'
    options.toolkitPackageJson = packageJson

    // eslint-disable-next-line no-useless-catch
    try {
      await compile('cli', 'dev', false, options)
    } catch (error) {
      throw error
    }
  })

program
  .command('release')
  .description('release the project')
  .option('--public-components', 'build public components')
  .option('--debug', 'debug build')
  .option('-f, --force', 'disable cache')
  .option('--copy-preview-image', 'copy preview image')
  .option('--install', 'install rpk after build')
  .option('--jerry', 'generate jerry snapshot')
  .option('--check-image-size', 'check image size')
  .option('--device-type <page-path>', 'set device type')
  .option('--assets-include <<pattern>>', 'set assets include pattern')
  .option('--dpi <dpi>', 'set device resolution density (DPI)')
  .option('--other-variables <variables>', 'set additional variables in the format "key1=value1&key2=value2"')
  .option('--compile-page <page-path>', 'set page path')
  .option('--remote-url <remote-url>', 'set remote url', '172.25.40.123:5555')
  .option('--cjb', 'generate cjb files')
  .option(
    '--enable-snapshot [value]',
    'enable snapshot/svd/vug/vru (default: true for watch, false for phone/foldable)',
  )
  .option('--rpk-path <rpk-path>', 'set rpk path', 'prod')
  /**
    // .option('--enable-e2e', 'inject test-suite for current project')
    // .option('--stats', 'analyse time and size of webpack output files')
    // .option('--devtool <value>', 'source map config')
    // .option('--disable-subpackages', 'disable subpackages')
    // .option('--disable-stream-pack', 'disable stream pack')
    // .option('--disable-sign', 'disable signature')
    // .option(
    //   '--disable-script-v8-v65',
    //   'disable compile script match with v8 version 6.5',
    // )
    // .option('--optimize-desc-meta', 'optimize desc meta')
    // .option('--optimize-css-attr', 'optimize css attr')
    // .option('--optimize-template-attr', 'optimize template attr')
    // .option('--optimize-style-page-level', 'optimize style in page')
    // .option('--optimize-style-app-level', 'optimize style in app ')
    // .option('--enable-lazy-component', 'lazy load component')
    // .option('--optimize-unused-resource', 'remove unused resource')
    // .option('--include-dsl-from-lib', 'bundle dsl to rpk')
    // .option('--match-sourcemap', 'match sourcemap')
    // .option('--enable-extract-css', 'extract css to json')
    // .option(
    //   '--split-chunks-mode <value>',
    //   'extract js module to single files',
    //   validateSplitChunksMode,
    // )
    // .option('--remove-ux-style', 'remove style object in js')
    // .option('--enable-istanbul', 'enable coverage for ux/js files')
    // .option('--enable-performance-check', 'inject performance log in code')
    // .option(
    //   '--enable-diagnosis [value]',
    //   'proxy console object, send log to server, write into project/logs',
    // )
    // .option(
    //   '--build-name-format <build-name-format>',
    //   'custom output rpk file name',
    //   validateBuildNameFormat,
    // )
   */

  .action(async (options) => {
    // { force: true, copyPreviewImage: true, publicComponents: true }
    // ponytail: undefined = auto-detect by device type; only 'false' disables
    if (options.enableSnapshot === 'false') options.enableSnapshot = false
    else if (options.enableSnapshot !== undefined) options.enableSnapshot = true
    options.command = 'release'
    options.toolkitPackageJson = packageJson
    // eslint-disable-next-line no-useless-catch
    try {
      await compile('cli', 'prod', false, options)
    } catch (error) {
      throw error
    }
  })

program
  .command('watch')
  .option('--other-variables <variables>', 'set additional variables in the format "key1=value1&key2=value2"')
  .option('-f, --force', 'disable cache')
  .option('--public-components', 'build public components')
  /**
  //   .description('recompile project while file changes')
    //   .option('--enable-e2e', 'inject test-suite for current project')
    //   .option('--devtool <value>', 'source map config')
    //   .option('--disable-subpackages', 'disable subpackages')
    //   .option('--disable-stream-pack', 'disable stream pack')
    //   .option(
    //     '--disable-script-v8-v65',
    //     'disable compile script match with v8 version 6.5',
    //   )
    //   .option('--include-dsl-from-lib', 'bundle dsl to rpk')
    //   .option('--match-sourcemap', 'match sourcemap')
    //   .option('--enable-extract-css', 'extract css to json')
    //   .option(
    //     '--split-chunks-mode <value>',
    //     'extract js module to single files',
    //     validateSplitChunksMode,
    //   )
    //   .option('--remove-ux-style', 'remove style object in js')
    //   .option('--enable-istanbul', 'enable coverage for ux/js files')
    //   .option('--enable-performance-check', 'inject performance log in code')
    //   .option(
    //     '--enable-diagnosis [value]',
    //     'proxy console object, send log to server, write into project/logs',
    //   )
    //   .option('--jerry', 'generate jerry snapshot')
    //   .option(
    //     '--build-name-format <build-name-format>',
    //     'custom output rpk file name',
    //     validateBuildNameFormat,
    //   )
   */
  .action(async (options) => {
    options.command = 'watch'
    options.toolkitPackageJson = packageJson
    // const compile = (await import('../lib/index.cjs')).compile
    // eslint-disable-next-line no-useless-catch
    try {
      await compile('cli', 'dev', true, options)
    } catch (error) {
      throw error
    }
  })

program.command('init-ndk').action(async (_) => {
  try {
    await initNdk()
  } catch (error) {
    const err = error || new Error('error is null or undefined.' + error)
    colorconsole.error(err.message)
  }
})

program.command('init-native-app').action(async (_) => {
  try {
    await initNativeApp()
  } catch (error) {
    const err = error || new Error('error is null or undefined.' + error)
    colorconsole.error(err.message)
  }
})

program.on('--help', () => {
  console.log()
  console.log(`Run ${chalk.cyan(`blueos <command> --help`)} for detailed usage of given command.`)
  console.log()
})

setTimeout(() => {
  program.parse(process.argv)

  if (!process.argv.slice(2).length) {
    program.outputHelp()
  }
}, 0)
