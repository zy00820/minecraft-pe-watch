import tailwindcss from 'tailwindcss'
import tailwindcssconfig from './tailwind.config.js'
import dpTextRescue from './dp-text-rescue.cjs'

export default {
  plugins: [tailwindcss(tailwindcssconfig), dpTextRescue()],
}
