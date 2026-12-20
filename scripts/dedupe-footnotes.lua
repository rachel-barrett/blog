-- When the same footnote label is used more than once (e.g. [^quine] twice), pandoc normally
-- creates a second copy of the note under a new number. Instead, keep only the first note and
-- make later references link to it, showing its number again. (The private repo's PDF build
-- has a LaTeX filter that does the same with \footref.)
--
-- Pandoc discards footnote labels when parsing, so a repeat is recognised by having exactly
-- the same content as an earlier note. The links match pandoc's own HTML (#fn<N>, with
-- class="footnote-ref"), minus the id, which only the first reference keeps for the back-link.

local seen = {}
local count = 0

function Note(note)
  local key = pandoc.write(pandoc.Pandoc(note.content), 'native')
  local number = seen[key]
  if number then
    return pandoc.RawInline('html',
      '<a href="#fn' .. number .. '" class="footnote-ref" role="doc-noteref"><sup>' .. number .. '</sup></a>')
  end
  count = count + 1
  seen[key] = count
  return note
end
