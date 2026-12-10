// Renderizado de texto enriquecido para descripciones de producto.
// El texto se escribe en el admin como texto plano con una sintaxis ligera:
//   **negrita**  *cursiva*  ![alt](https://url-de-imagen)  https://enlace
//   [Texto del botón](https://enlace) → botón clicable
//   [Texto](#btn-comprar) → tarjeta destacada; el texto del enlace va al botón
//   | col1 | col2 | (+ fila separadora |---|---|) → tabla Markdown
//   > cita → tarjeta de compra si invita a comprar (#btn-comprar), cita suave si no
// Las URLs de imagen solas en su propia línea también se muestran como imagen.
// Todo el HTML entrante se escapa primero: solo se generan etiquetas propias,
// por lo que el resultado es seguro para usar con v-html.

const IMAGE_URL_RE = /^https?:\/\/\S+$/i
const IMAGE_EXT_RE = /^https?:\/\/\S+\.(jpe?g|png|gif|webp|avif|svg)(\?\S*)?$/i
const CLOUDINARY_RE = /^https?:\/\/res\.cloudinary\.com\/\S+\/upload\/\S+$/i

// Texto plano para previews en tarjetas: descarta tablas, imágenes, URLs sueltas
// y blockquotes; limpia la sintaxis Markdown restante y limita a maxChars.
// Con ellipsis=false el corte es por palabra (sin "…"), pensado para acompañar
// en línea un botón "Ver más" al final de la segunda línea.
export const plainPreview = (
  raw: string | null | undefined,
  maxChars = 160,
  ellipsis = true,
): string => {
  if (!raw) return ''
  const text = raw
    .split('\n')
    .filter((line) => {
      const t = line.trim()
      if (!t) return false
      if (t.startsWith('|')) return false
      if (/^(https?:\/\/|!\[|>)/i.test(t)) return false
      return true
    })
    .join(' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_#`]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
  if (!text || text.length <= maxChars) return text
  let cut = text.slice(0, maxChars)
  if (!ellipsis) {
    // No cortar a mitad de palabra: cae al último espacio relevante
    const lastSpace = cut.lastIndexOf(' ')
    if (lastSpace > maxChars * 0.55) cut = cut.slice(0, lastSpace)
  }
  return ellipsis ? `${cut.trimEnd()}…` : cut.trimEnd()
}

const isImageUrl = (url: string): boolean =>
  IMAGE_EXT_RE.test(url) || CLOUDINARY_RE.test(url)

const escapeHtml = (text: string): string =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const escapeAttr = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const safeUrl = (url: string): string => {
  const trimmed = url.trim()
  return /^https?:\/\//i.test(trimmed) ? trimmed : ''
}

// Negrita/cursiva sobre un fragmento ya escapado (se reutiliza en tablas y citas)
const formatInline = (text: string): string =>
  text
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/(^|[^_\w])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>')

// ===== Tablas Markdown =====
const isTableDivider = (line: string): boolean => {
  const t = line.trim()
  return t.includes('|') && t.includes('-') && /^[\s|:-]+$/.test(t)
}

const isTableRow = (line: string): boolean => {
  const t = line.trim()
  return t.startsWith('|') && t.endsWith('|') && !isTableDivider(t)
}

const splitTableRow = (line: string): string[] =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim())

const TABLE_WRAP_CLS = 'my-3 overflow-x-auto rounded-[10px] border border-black/10 bg-white'
const TABLE_CLS = 'w-full min-w-[420px] border-collapse text-left font-roundo text-[0.8rem]'
const TABLE_TH_CLS =
  'bg-[#f1efe8] px-3 py-2.5 text-left font-bold text-[#4a4a42] border-b border-black/10 whitespace-nowrap'
const TABLE_TD_CLS = 'px-3 py-2.5 align-top leading-relaxed text-[#4a4a42]'
const TABLE_TD_BORDER_CLS = 'border-b border-black/[0.07]'

const renderTableBlock = (header: string[], rows: string[][]): string => {
  const ths = header
    .map((cell) => `<th class="${TABLE_TH_CLS}">${formatInline(cell)}</th>`)
    .join('')
  const trs = rows
    .map((row, idx) => {
      const isLast = idx === rows.length - 1
      return `<tr>${row
        .map(
          (cell) =>
            `<td class="${TABLE_TD_CLS}${isLast ? '' : ` ${TABLE_TD_BORDER_CLS}`}">${formatInline(cell)}</td>`,
        )
        .join('')}</tr>`
    })
    .join('')
  return `<div class="${TABLE_WRAP_CLS}"><table class="${TABLE_CLS}"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`
}

const extractTables = (text: string, pushBlock: (html: string) => string): string => {
  const lines = text.split('\n')
  const result: string[] = []
  let i = 0
  while (i < lines.length) {
    if (isTableRow(lines[i]) && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
      const header = splitTableRow(lines[i])
      i += 2
      const rows: string[][] = []
      while (i < lines.length && isTableRow(lines[i])) {
        rows.push(splitTableRow(lines[i]))
        i++
      }
      result.push(pushBlock(renderTableBlock(header, rows)))
      continue
    }
    result.push(lines[i])
    i++
  }
  return result.join('\n')
}

// ===== Tarjeta destacada de compra (#btn-comprar) =====
const BUY_CARD_CLS =
  'my-2 flex flex-wrap items-center gap-3 rounded-lg border border-[#c5a059] bg-[#2d4f3e] px-4 pt-2.5 pb-6.5 text-white'
const BUY_CARD_TEXT_CLS = 'm-0 min-w-[180px] flex-1 text-sm leading-relaxed text-white/90'
const BUY_CARD_BTN_CLS =
  'shrink-0 cursor-pointer rounded-xl border border-[#c5a059] bg-[#fdf6e9] px-4 py-2.5 font-roundo text-xs font-bold text-[#2d4f3e] no-underline! transition hover:bg-[#c5a059] hover:text-[#003d1f]'

// El texto del párrafo va a la izquierda; el botón usa el texto extraído del
// enlace [Texto del botón](#btn-comprar) o el fallback "Apoyar y comprar →".
const renderBuyCard = (text: string, btnLabel = ''): string => {
  const label = btnLabel.trim() || 'Apoyar y comprar →'
  const paragraph = text.trim() ? `<p class="${BUY_CARD_TEXT_CLS}">${formatInline(text.trim())}</p>` : ''
  return `<div class="${BUY_CARD_CLS}">${paragraph}<a href="#btn-comprar" data-buy-cta class="${BUY_CARD_BTN_CLS}">${label}</a></div>`
}

// ===== Blockquotes (> …) =====
const QUOTE_CLS =
  'my-2 border-l-4 border-[#c5a059] bg-white/60 pl-3 italic text-[#4a4a42]'

const extractBlockquotes = (text: string, pushBlock: (html: string) => string): string => {
  const lines = text.split('\n')
  const result: string[] = []
  let i = 0
  while (i < lines.length) {
    if (!/^\s*&gt;/.test(lines[i])) {
      result.push(lines[i])
      i++
      continue
    }
    // Consumir saltos en blanco inmediatamente anteriores a la cita
    while (result.length && !result[result.length - 1].trim()) result.pop()
    const quoteLines: string[] = []
    while (i < lines.length && /^\s*&gt;/.test(lines[i])) {
      quoteLines.push(lines[i])
      i++
    }
    // Consumir saltos en blanco inmediatamente posteriores a la cita
    while (i < lines.length && !lines[i].trim()) i++
    let btnLabel = ''
    const originalLines: string[] = []
    const bodyLines: string[] = []
    for (const line of quoteLines) {
      const stripped = line.replace(/^\s*&gt;\s?/, '')
      originalLines.push(stripped)
      // [Texto del botón](#btn-comprar) → se extrae para el botón y se elimina del párrafo
      const rest = stripped
        .replace(/\[([^\]]+)\]\(#btn-comprar\)/g, (_m, t: string) => {
          btnLabel = t.trim()
          return ''
        })
        .replace(/\s{2,}/g, ' ')
        .trim()
      if (rest) bodyLines.push(rest)
    }
    const isBuyInvitation = originalLines.some((l) => l.includes('#btn-comprar'))
    result.push(
      pushBlock(
        isBuyInvitation
          ? renderBuyCard(bodyLines.join('<br />'), btnLabel)
          : `<blockquote class="${QUOTE_CLS}">${formatInline(originalLines.join('<br />'))}</blockquote>`,
      ),
    )
  }
  return result.join('\n')
}

export const renderRichText = (raw: string | null | undefined): string => {
  if (!raw) return ''
  const escaped = escapeHtml(raw)
  const blocks: string[] = []
  const pushBlock = (html: string): string => {
    const idx = blocks.length
    blocks.push(html)
    return `\u0000BLK${idx}\u0000`
  }

  // 1) Tablas Markdown → placeholder
  let out = extractTables(escaped, pushBlock)

  // 2) Blockquotes → placeholder (antes de convertir enlaces)
  out = extractBlockquotes(out, pushBlock)

  // 3) Imágenes en sintaxis ![alt](url) → placeholder
  out = out.replace(
    /!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g,
    (_match, alt: string, url: string) => {
      const safe = safeUrl(url)
      if (!safe) return ''
      return pushBlock(
        `<img src="${escapeAttr(safe)}" alt="${escapeAttr(alt)}" loading="lazy" decoding="async" class="rich-img" />`,
      )
    },
  )

  // 4) Enlaces [Texto](#btn-comprar) → tarjeta destacada: el texto del enlace va
  // al botón y el resto de la línea queda como párrafo de la tarjeta
  out = out
    .split('\n')
    .map((line) => {
      if (!line.includes('](#btn-comprar)')) return line
      let btnLabel = ''
      const rest = line
        .replace(/\[([^\]]+)\]\(#btn-comprar\)/g, (_m, t: string) => {
          btnLabel = t.trim()
          return ''
        })
        .replace(/\s{2,}/g, ' ')
        .trim()
      return pushBlock(renderBuyCard(rest, btnLabel))
    })
    .join('\n')

  // 5) Botones en sintaxis [Texto](https://url) → placeholder (antes que los enlaces sueltos)
  out = out.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    (_match, text: string, url: string) => {
      const safe = safeUrl(url)
      if (!safe) return text
      return pushBlock(
        `<a href="${escapeAttr(safe)}" target="_blank" rel="noopener noreferrer" class="rich-btn">${text}</a>`,
      )
    },
  )

  // 6) URLs de imagen solas en su propia línea → placeholder
  out = out
    .split('\n')
    .map((line) => {
      const trimmed = line.trim()
      if (trimmed && IMAGE_URL_RE.test(trimmed) && isImageUrl(trimmed)) {
        return pushBlock(
          `<img src="${escapeAttr(trimmed)}" alt="" loading="lazy" decoding="async" class="rich-img" />`,
        )
      }
      return line
    })
    .join('\n')

  // 7) Enlaces sueltos → <a> (después de imágenes para no romperlas)
  out = out.replace(
    /(^|[\s(])((?:https?:\/\/)[^\s<)\u0000]+[^\s<)\u0000.,;:!?])/g,
    (match, prefix: string, url: string) => {
      const safe = safeUrl(url)
      if (!safe) return match
      return `${prefix}<a href="${escapeAttr(safe)}" target="_blank" rel="noopener noreferrer">${url}</a>`
    },
  )

  // 8) Negrita y cursiva
  out = formatInline(out)

  // 9) Saltos de línea → <br /> — primero se eliminan los saltos pegados a un
  // placeholder para que los bloques (tarjeta de compra, tablas, imágenes…)
  // no queden con <br /> o <p> vacíos antes/después
  out = out
    .replace(/\n+(?=\u0000BLK)/g, '')
    .replace(/(?<=\u0000BLK\d+\u0000)\n+/g, '')
    .replace(/\n/g, '<br />')

  // 10) Restaurar imágenes, botones, tablas, citas y tarjetas de compra
  out = out.replace(/\u0000BLK(\d+)\u0000/g, (_match, idx: string) => blocks[Number(idx)] ?? '')

  return out
}
