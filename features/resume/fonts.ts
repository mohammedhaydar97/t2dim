import {
  Inter, Lato, Merriweather, Montserrat, Noto_Sans_Arabic, Nunito, Open_Sans, Playfair_Display,
  Poppins, Quicksand, Raleway, Roboto, Source_Serif_4, Ubuntu,
} from 'next/font/google'

// Every font the CV Studio offers, self-hosted by next/font. Each one exposes
// a CSS variable that FONT_CATALOG (model/catalog.ts) refers to. Only Inter,
// the editor's own UI font, is preloaded; the rest load when a CV uses them.

const inter = Inter({ subsets: ['latin'], variable: '--font-cv-inter', display: 'swap' })
const ubuntu = Ubuntu({ weight: ['400', '500', '700'], variable: '--font-cv-ubuntu', display: 'swap', preload: false })
const lato = Lato({ weight: ['400', '700'], variable: '--font-cv-lato', display: 'swap', preload: false })
const roboto = Roboto({ variable: '--font-cv-roboto', display: 'swap', preload: false })
const montserrat = Montserrat({ variable: '--font-cv-montserrat', display: 'swap', preload: false })
const merriweather = Merriweather({ variable: '--font-cv-merriweather', display: 'swap', preload: false })
const sourceSerif = Source_Serif_4({ variable: '--font-cv-source-serif', display: 'swap', preload: false })
const raleway = Raleway({ variable: '--font-cv-raleway', display: 'swap', preload: false })
const quicksand = Quicksand({ variable: '--font-cv-quicksand', display: 'swap', preload: false })
const nunito = Nunito({ variable: '--font-cv-nunito', display: 'swap', preload: false })
const openSans = Open_Sans({ variable: '--font-cv-open-sans', display: 'swap', preload: false })
const poppins = Poppins({ weight: ['400', '500', '600', '700'], variable: '--font-cv-poppins', display: 'swap', preload: false })
const playfair = Playfair_Display({ variable: '--font-cv-playfair', display: 'swap', preload: false })
const arabic = Noto_Sans_Arabic({ variable: '--font-cv-arabic', display: 'swap', preload: false })

/** Put on the studio's root element so every font variable is defined. */
export const cvFontVariables = [
  inter, ubuntu, lato, roboto, montserrat, merriweather, sourceSerif, raleway, quicksand, nunito,
  openSans, poppins, playfair, arabic,
].map((f) => f.variable).join(' ')
