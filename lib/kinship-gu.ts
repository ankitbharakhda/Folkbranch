// Gujarati + Gujlish kinship terms.
// GU      -> Gujarati script (ગુજરાતી)
// GU_LATN -> Gujlish, roman transliteration (e.g. kaki, fai, mami, masi)
// Contract: lib/kinship-words.ts. Modelled on kinship-ca.ts.
//
// Aunt/uncle depend on SIDE (paternal/maternal) and VIA (father's brother etc.).
// Pass `path` as the 5th argument to blood(); without it we fall back to kaka/kaki.
import type { KinWords } from './kinship-words'
import type { Sex } from './types'

type MF = 'M' | 'F'
type Pair = [string, string] // [gujarati, gujlish]

// ---- script selector -------------------------------------------------------
// 'gu'  -> Gujarati script
// 'latn'-> Gujlish (roman)
let SCRIPT: 'gu' | 'latn' = 'gu'
export const setScript = (s: 'gu' | 'latn') => { SCRIPT = s }
const T = (p: Pair) => (SCRIPT === 'latn' ? p[1] : p[0])

const both = (s: Sex, term: (x: MF) => string, neutral?: string) =>
  s === 'M' || s === 'F' ? term(s) : neutral ?? `${term('M')}/${term('F')}`

// ---- ordinals --------------------------------------------------------------
const ORD_M: Pair[] = [
  ['', ''], ['પહેલા', 'pahela'], ['બીજા', 'bija'], ['ત્રીજા', 'trija'],
  ['ચોથા', 'chotha'], ['પાંચમા', 'panchma'], ['છઠ્ઠા', 'chhatha'],
  ['સાતમા', 'satma'], ['આઠમા', 'athma'], ['નવમા', 'navma'], ['દસમા', 'dasma'],
]
const ORD_F: Pair[] = [
  ['', ''], ['પહેલી', 'pah Eli'.replace(' ', '')], ['બીજી', 'biji'], ['ત્રીજી', 'triji'],
  ['ચોથી', 'chothi'], ['પાંચમી', 'panchmi'], ['છઠ્ઠી', 'chhathi'],
  ['સાતમી', 'satmi'], ['આઠમી', 'athmi'], ['નવમી', 'navmi'], ['દસમી', 'dasmi'],
]
const ord = (n: number, x: MF): string => {
  const row = x === 'F' ? ORD_F[n] : ORD_M[n]
  if (row) return T(row)
  return x === 'F' ? `${n}મી`.replace('મી', SCRIPT === 'latn' ? 'mi' : 'મી') : `${n}મા`.replace('મા', SCRIPT === 'latn' ? 'ma' : 'મા')
}

// ---- core tables -----------------------------------------------------------
const UP: Pair[][] = [
  [['', ''], ['', '']],
  [['પિતા', 'pita'], ['માતા', 'mata']],
  [['દાદા', 'dada'], ['દાદી', 'dadi']],
  [['પરદાદા', 'pardada'], ['પરદાદી', 'pardadi']],
  [['પરપરદાદા', 'parpardada'], ['પરપરદાદી', 'parpardadi']],
  [['ચોથા પૂર્વજ', 'chotha purvaj'], ['ચોથી પૂર્વજ', 'chothi purvaj']],
]
const DOWN: Pair[][] = [
  [['', ''], ['', '']],
  [['પુત્ર', 'putra'], ['પુત્રી', 'putri']],
  [['પૌત્ર', 'pautra'], ['પૌત્રી', 'pautri']],
  [['પરપૌત્ર', 'parpautra'], ['પરપૌત્રી', 'parpautri']],
  [['પરપરપૌત્ર', 'parparpautra'], ['પરપરપૌત્રી', 'parparpautri']],
  [['ચોથા વંશજ', 'chotha vanshaj'], ['ચોથી વંશજ', 'chothi vanshaj']],
]
const UNCLE: Pair[][] = [
  [['', ''], ['', '']],
  [['કાકા', 'kaka'], ['કાકી', 'kaki']],
  [['પરકાકા', 'parkaka'], ['પરકાકી', 'parkaki']],
  [['પરપરકાકા', 'parparkaka'], ['પરપરકાકી', 'parparkaki']],
]
const NEPHEW: Pair[][] = [
  [['', ''], ['', '']],
  [['ભત્રીજો', 'bhatrijo'], ['ભત્રીજી', 'bhatriji']],
  [['પરભત્રીજો', 'parbhatrijo'], ['પરભત્રીજી', 'parbhatriji']],
  [['પરપરભત્રીજો', 'parparbhatrijo'], ['પરપરભત્રીજી', 'parparbhatriji']],
]
const pick = (row: Pair[], x: MF) => T(row[x === 'M' ? 0 : 1])

const anc = (n: number, x: MF): string =>
  UP[n] ? pick(UP[n], x) : `${ord(n - 4, x)} ${T(x === 'M' ? ['પૂર્વજ', 'purvaj'] : ['પૂર્વજ', 'purvaj'])}`
const desc = (n: number, x: MF): string =>
  DOWN[n] ? pick(DOWN[n], x) : `${ord(n - 4, x)} ${T(['વંશજ', 'vanshaj'])}`
const kin = (c: number, x: MF): string =>
  c === 1
    ? pick([['ભાઈ', 'bhai'], ['બહેન', 'bahen']], x)
    : c === 2
      ? pick([['ભાઈ', 'bhai'], ['બહેન', 'bahen']], x)
      : `${T(['કઝિન', 'kazin'])} ${ord(c - 1, x)}`

// ---- aunt/uncle resolution by path ----------------------------------------
type Path = { side?: 'paternal' | 'maternal'; via?: 'brother' | 'sister' } | undefined

const AUNT_UNCLE: Record<string, Pair> = {
  'paternal:brother:M': ['કાકા', 'kaka'],
  'paternal:brother:F': ['કાકી', 'kaki'],
  'paternal:sister:M': ['ફુઆ', 'fua'],
  'paternal:sister:F': ['ફઈ', 'fai'],
  'maternal:brother:M': ['મામા', 'mama'],
  'maternal:brother:F': ['મામી', 'mami'],
  'maternal:sister:M': ['માસા', 'masa'],
  'maternal:sister:F': ['માસી', 'masi'],
}
const auntUncle = (x: MF, path: Path): string | null => {
  if (!path?.side || !path?.via) return null
  const p = AUNT_UNCLE[`${path.side}:${path.via}:${x}`]
  return p ? T(p) : null
}

// ---- KinWords factory ------------------------------------------------------
function makeWords(): KinWords {
  return {
    blood(up, down, s, half, path?: Path) {
      const term = (x: MF): string => {
        if (down === 0) return anc(up, x)
        if (up === 0) return desc(down, x)
        if (up === 1 && down === 1 && half)
          return pick([['સાવકા ભાઈ', 'savka bhai'], ['સાવકી બહેન', 'savki bahen']], x)
        if (up === down) return kin(up, x)
        if (up > down) {
          const k = up - down
          if (k === 2 && down === 1) {
            const r = auntUncle(x, path)
            if (r) return r
          }
          if (UNCLE[k]) {
            return down === 1
              ? pick(UNCLE[k], x)
              : `${pick(UNCLE[k], x)} ${ord(down, x)}`
          }
          return `${kin(down, x)} (${anc(k, 'M')} ${T(['તરફથી', 'tarafthi'])})`
        }
        const k = down - up
        if (NEPHEW[k]) {
          return up === 1
            ? pick(NEPHEW[k], x)
            : `${pick(NEPHEW[k], x)} ${ord(up, x)}`
        }
        return `${desc(k, x)} (${kin(up, 'M')} ${T(['તરફથી', 'tarafthi'])})`
      }
      return both(s, term, down === 0 && up === 1 ? T(['વાલી', 'vali']) : undefined)
    },

    adopted(label, s) {
      const parts = label.split('/')
      const d = T(['દત્તક', 'dattak'])
      if (s !== 'M' && s !== 'F' && parts.length === 2)
        return `${parts[0]} ${d}/${parts[1]} ${d}`
      return `${label} ${d}`
    },

    spouse: (s) => both(s, (x) => pick([['પતિ', 'pati'], ['પત્ની', 'patni']], x), T(['જીવનસાથી', 'jivansathi'])),

    stepParent: (s) =>
      both(s, (x) =>
        pick([['સાવકા પિતા', 'savka pita'], ['સાવકી માતા', 'savki mata']], x)),
    stepChild: (s) =>
      both(s, (x) =>
        pick([['સાવકો પુત્ર', 'savko putra'], ['સાવકી પુત્રી', 'savki putri']], x)),

    partnersChild: (s, partner) =>
      this.spouseKin(both(s, (x) => pick([['પુત્ર', 'putra'], ['પુત્રી', 'putri']], x)), partner),

    parentsPartner: (s, parent) => {
      const sp = both(s, (x) => pick([['પતિ', 'pati'], ['પત્ની', 'patni']], x), T(['જીવનસાથી', 'jivansathi']))
      const who = parent === 'F' ? T(['માતા', 'mata']) : parent === 'M' ? T(['પિતા', 'pita']) : T(['વાલી', 'vali'])
      return `${sp} (${who} ${T(['તરફથી', 'tarafthi'])})`
    },

    inLawViaSpouse(key, _me, _spouse, s) {
      if (key === '1,0')
        return both(s, (x) => pick([['સસરા', 'sasra'], ['સાસુ', 'sasu']], x))
      if (key === '1,1')
        return both(s, (x) =>
          pick([['સાળો/દિયર', 'salo/diyar'], ['સાળી/નણંદ', 'sali/nanand']], x))
      return null
    },

    inLawOfKin(key, s) {
      if (key === '0,1')
        return both(s, (x) => pick([['જમાઈ', 'jamai'], ['વહુ', 'vahu']], x))
      if (key === '1,1')
        return both(s, (x) => pick([['બનેવી', 'banevi'], ['ભાભી', 'bhabhi']], x))
      return null
    },

    spouseKin: (term, spouse) => {
      const sp = spouse === 'M'
        ? T(['પતિ', 'pati'])
        : spouse === 'F'
          ? T(['પત્ની', 'patni'])
          : T(['જીવનસાથી', 'jivansathi'])
      return term.split('/').map((t) => `${t} (${sp} ${T(['તરફથી', 'tarafthi'])})`).join('/')
    },

    kinSpouse(term, s, via) {
      const parts = term.split('/')
      const who = both(s, (x) => pick([['પતિ', 'pati'], ['પત્ની', 'patni']], x), T(['જીવનસાથી', 'jivansathi']))
      const taraf = T(['તરફથી', 'tarafthi'])
      if (parts.length === 2 && via !== 'M' && via !== 'F')
        return `${who} (${parts[0]} ${taraf})/${who} (${parts[1]} ${taraf})`
      return `${who} (${term} ${taraf})`
    },

    your(label, s): string {
      const poss = s === 'F' ? T(['તમારી', 'tamari']) : T(['તમારા', 'tamara'])
      const parts = label.split('/')
      if (parts.length === 2) {
        const p0 = s === 'F' ? T(['તમારી', 'tamari']) : T(['તમારા', 'tamara'])
        const p1 = s === 'F' ? T(['તમારી', 'tamari']) : T(['તમારી', 'tamari'])
        return `${p0} ${parts[0]}/${p1} ${parts[1]}`
      }
      return `${poss} ${label}`
    },
  }
}

// ---- exports ---------------------------------------------------------------
// Gujarati script instance
setScript('gu')
export const GU: KinWords = makeWords()

// Gujlish (roman) instance
setScript('latn')
export const GU_LATN: KinWords = makeWords()

// restore default
setScript('gu')