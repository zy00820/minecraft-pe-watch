# blueos-pack

blueos-pack 是一个为蓝河应用开发者提供的工具，旨在帮助开发和打包 BlueOS 应用。它支持通过图形化界面或命令行接口 (CLI) 进行操作，涵盖了从环境变量配置、静态资源替换、PostCSS 配置到设备模拟等多方面的功能。

## 安装

```sh
npm install blueos-pack --registry=http://npm.vmic.xyz/ -D
```

## 使用指南

本指南将详细介绍这些功能，并为您提供实际操作步骤和配置示例，帮助您高效使用 blueos-pack。

## 1. 命令行接口

blueos-pack 提供了一套灵活的命令行接口 (CLI)，允许开发者方便地在终端进行项目的编译、打包、和 watch 模式操作。以下是支持的主要命令。

| 选项              | 描述                  |
| ----------------- | --------------------- |
| `build`           | debug 模式打包        |
| `release`         | release 模式打包      |
| `watch`           | watch 模式打包        |
| `init-ndk`        | 初始化本地 ndk 工具链 |
| `init-native-app` | 创建原生应用          |

#### 1.1 npx jax build

用于构建调试版本或测试版本。适合开发过程中需要快速生成调试包时使用。

#### 输出rpk路径示例：

```
dist/watch-round/debug/com.example.demo.debug.1.0.0.rpk
```

#### 选项：

| 选项                            | 描述                                                                                     |
| ------------------------------- | ---------------------------------------------------------------------------------------- |
| `--device-type <type>`          | 设置设备类型                                                                             |
| `--assets-include <pattern>`    | 设置资源包含模式                                                                         |
| `--public-components`           | 构建公共组件                                                                             |
| `--other-variables <variables>` | 设置附加变量                                                                             |
| `--debug`                       | 生成调试版本                                                                             |
| `--copy-preview-image`          | 复制预览图像                                                                             |
| `-f, --force`                   | 禁用缓存，强制重新编译                                                                   |
| `--jerry`                       | 生成 jerry 快照                                                                          |
| `--dpi <dpi>`                   | 设置设备分辨率密度 (DPI)                                                                 |
| `--enable-snapshot [value]`     | 控制 snapshot/svd/vug/vru 产物开关，仅 `false` 关闭，默认 watch 开启 phone/foldable 关闭 |

#### 1.2 npx jax release

用于构建发布版本，适合准备发布到生产环境时使用。

#### 输出路径示例：

```
dist/watch-round/release/com.example.demo.release.1.0.0.rpk
```

#### 1.3 npx jax watch

进入watch模式，当代码文件发生变动时，自动重新编译打包。适合频繁调试和开发时使用。

## 2. IDE 调用

BlueOS Studio 提供了一套直观的图形化界面，允许开发者选择不同的构建参数进行打包，包括包类型、环境变量和自定义变量。如下图所示：
<img src="https://zhanstatic.vivo.com.cn/wukong/img/e2cd5e4a-9faf-4711-a907-d0d03f11982e.png" alt="ide-package-othervar1.png" style="zoom:50%;" />

### 2.1 选择类型

#### 包类型

- **debug**：用于调试，包含调试信息，文件体积较大，不会进行压缩和优化。
- **release**：用于生产环境，进行代码优化、压缩，删除调试信息和未使用代码，文件体积更小。

### 2.2 设置环境变量

#### 环境分类

- **production**：生产环境。
- **development**：开发环境。
- **test**：测试环境。

#### 代码示例

```js
const isProductionEnv = process.env.NODE_ENV === 'production'
const requestBaseUrl = isProductionEnv ? 'https://api.prod.com' : 'https://api.dev.com'

if (isProductionEnv) {
  console.log('Running in production mode.')
} else {
  console.log('Running in development mode.')
}
```

### 2.3 配置其他变量

开发者可以通过 IDE 中的 "其他变量" 输入框定义自定义参数，入口如下图。
<img src="https://zhanstatic.vivo.com.cn/wukong/img/88f97d78-266f-40d9-965d-8d985d27044f.png" alt="ide-package" style="zoom:50%;" />

#### 示例：

```
buildId=1&featureFlag="true"
```

在代码中，您可以在 js 中访问这些自定义变量：

```js
const buildId = process.env.buildId
const featureFlag = process.env.featureFlag === 'true'

console.log(`Build ID: ${buildId}`)
console.log(`Feature Flag: ${featureFlag}`)
```

### 2.4 切换设备类型

在 BlueOS Studio 中，您还可以通过点击模拟器上的切换设备类型按钮来不同设备类型对应的代码。
![simulator-icon.png](https://zhanstatic.vivo.com.cn/wukong/img/a742782c-d604-4205-ae23-1d790032d991.png)

## 3. 功能概述

### 3.1 Define 静态替换

define 配置项允许在构建时将常量静态替换成指定的值。它通常用于注入环境变量或进行条件编译。

#### 如何使用

在 build.config.js 文件中，您可以通过 define 来定义静态常量。例如：

```js
module.exports = {
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
}
```

#### 配置说明

- `'process.env.NODE_ENV'`：定义了一个常量，表示当前的环境变量 NODE_ENV。
- `JSON.stringify('production')`：将 'production' 字符串转换为符合 JavaScript 语法的格式，构建时会替换所有 process.env.NODE_ENV 的引用。

#### 示例

在页面 js 中使用之前定义的静态常量。

```js
if (process.env.NODE_ENV === 'production') {
  console.log('Production environment')
} else {
  console.log('Development environment')
}
```

在构建时，process.env.NODE_ENV 会被替换为 'production'，所以最终输出会是：

```
Production environment
```

#### 适用场景

- **环境配置**：根据不同环境（开发、生产、测试等）注入不同的变量，如 API URL、日志级别等。

### 3.2 资源替换

blueos-pack 提供了对静态资源的灵活替换功能。详细的配置方式请参考 [assetsInclude.md 配置文档](./docs/assetsInclude.md)或[<1.0.9-alpha.23>+](http://docs.vivo.xyz/s/mWnnnoPT)。

### 3.3 PostCSS 配置

#### 介绍

PostCSS 是一个用于处理 CSS 文件的工具，可以实现自动添加浏览器前缀、优化 CSS、以及使用现代 CSS 特性等功能。在 BlueOS 中，可以通过 postcss.config.js 配置文件启用 PostCSS 插件，如集成 Tailwind CSS。

#### 如何使用

在 build.config.js 文件中，指定 postcss.config.js 配置文件的位置：

```js
// build.config.js
module.exports = {
  css: {
    postcss: './postcss.config.js',
  },
}
```

#### 配置说明

- `postcss.config.js`：指定了 PostCSS 配置文件路径，BlueOS 会自动读取并应用此配置。
- PostCSS 插件：可以启用 Tailwind CSS 等插件进行样式处理。

#### postcss.config.js 示例

```js
// postcss.config.js
const tailwindcss = require('tailwindcss')
const tailwindcssconfig = require('./tailwind.config.js')

module.exports = {
  plugins: [tailwindcss(tailwindcssconfig)],
}
```

#### tailwind.config.js 示例

完整 `tailwind.config.js` 请参考 [tailwind.config.js](./tailwind.config.js)

```js
// tailwind.config.js
const colors = require('tailwindcss/colors')

module.exports = {
  mode: 'jit',
  content: ['./src/**/*.{ux,html,js,ts}'],
  purge: {
    enabled: true,
    content: ['./src/**/*.{ux,html,js,ts}'],
  },
  corePlugins: {
    // ...
  },
  darkMode: false,
  theme: {
    // ...
  },
}
```

#### 适用场景

- **样式自动化**：通过 PostCSS 和 Tailwind CSS，简化开发流程，提高样式管理效率。

### 3.4 Alias 别名

#### 介绍

alias 功能允许为模块路径定义简短的别名，避免在代码中使用冗长的相对路径，尤其在大型项目中，别名能显著提高代码可读性和可维护性。

#### 如何使用

在 build.config.js 文件中，您可以通过 resolve.alias 配置项定义别名：

```js
module.exports = {
  resolve: {
    alias: {
      '@': './src',
      '~': './src',
    },
  },
}
```

#### 配置说明

- `'@'`：定义了一个别名 @，指向 ./src 目录。您可以通过 `@/components/Button` 引用 `./src/components/Button` 文件。
- `'~'`：定义了另一个别名 ~，指向相同的目录，便于根据需求选择不同别名。

#### 示例

```js
import Button from '@/components/Button' // 使用 '@' 别名
import Button from '~/components/Button' // 使用 '~' 别名
```

#### 适用场景

- **简化路径**：避免在大型项目中书写复杂的相对路径。
- **组织结构清晰**：通过别名管理不同模块路径，使项目结构更加清晰，代码更易理解。

## 4. NDK 开发

NDK 开发当前仅眼镜 (glasses) 应用支持

全局安装 blueos-pack

```
npm install blueos-pack --registry=http://npm.vmic.xyz/ -g
```

第一次进行 ndk 开发前，需要执行 `jax init-ndk` 来初始化本地 ndk 工具链。

### 4.1 创建原生应用

```
# 创建原生应用
jax init-native-app

# cd 到应用根目录
cd /Users/name/Documents/blueos-native-app

# 打包原生应用
jax build
```

### 4.2 配置 NDK 构建

```js
// blueos-native-app/build.config.js
module.exports = {
  externalNativeOptions: {
    path: './src/CMakeLists.txt',
    arguments: '', // 暂不支持
    cppFlags: '', // 暂不支持
    abiFilters: ['arm64-v8a', 'x86_64', 'armeabi-v7a'],
  },
}
```

使用 `externalNativeOptions ` 选项配置 NDK 构建。

- path: 指定 `CMakeLists.txt` 所在路径

- arguments: CMake编译参数，如 `"-DBLUEOS_SDK_NATIVE=\"/Users/name/blueos_sdk\""`

- cppFlags: C++编译器参数

- 当前支持的ABI编译环境，包括：
  - arm64-v8a （默认）
  - x86_64

tips:

- 生成的 bin 文件位于 `<rpk>/bin/<arc_abi>`
- 生成的 lib 文件位于 `<rpk>/lib/<arc_abi>`
- 请勿自定义 CMAKE_ARCHIVE_OUTPUT_DIRECTORY、CMAKE_LIBRARY_OUTPUT_DIRECTORY、CMAKE_RUNTIME_OUTPUT_DIRECTORY

## 5. 注意事项

### 5.1 路径限制

项目路径中不能包含中文字符和空格，以确保构建工具的兼容性和稳定性。

### 5.2 API 调用限制

在页面 onInit 及之前的时机，不能调用 feature API。推荐将 API 调用放在 onReady 或更晚的生命周期阶段。
