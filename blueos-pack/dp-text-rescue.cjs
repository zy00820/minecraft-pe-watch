/* eslint-disable no-undef */
// ponytail: tailwind JIT 不识别 dp 单位，text-[12dp] 被误路由给 textColor 产出非法 color:12dp。
// 跑在 tailwind 之后，把"选择器含 text-[<纯长度>] 片段"的规则里误产的 color 捞回 font-size。
// 安全性：只改值为纯长度的 color（误产那条），合法 color 不动；已有 font-size 时删掉误产 color。
// tailwind 升级修对路由后此插件自动空操作且无害。
const lengthRe = /^-?\d+(?:\.\d+)?(?:px|dp|rem|em|%|vh|vw|pt|cm|mm|in)$/
const textFragment = /text-\\\[(\S+?)\\\]/g

const dpTextRescue = () => ({
  postcssPlugin: 'dp-text-rescue',
  Rule(rule) {
    if (!rule.selector.includes('text-\\[')) return
    let hit = false
    for (const m of rule.selector.matchAll(textFragment)) {
      if (lengthRe.test(m[1].replace(/\\([.\\])/g, '$1'))) {
        hit = true
        break
      }
    }
    if (!hit) return
    const hasFontSize = rule.some((decl) => decl.type === 'decl' && decl.prop === 'font-size')
    rule.walkDecls((decl) => {
      if (decl.prop === 'color' && lengthRe.test(decl.value.trim())) {
        if (hasFontSize) decl.remove()
        else decl.prop = 'font-size'
      }
    })
  },
})
dpTextRescue.postcss = true

module.exports = dpTextRescue
