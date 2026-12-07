-- Adds a small "#" link after each subheading, pointing at the heading's own id, so readers
-- can link to a section (e.g. /recursive-tuples/#the-definition). Used for the website only.
function Header(h)
  if h.level >= 2 and h.identifier ~= '' then
    h.content:insert(pandoc.RawInline('html',
      '<a class="heading-anchor" href="#' .. h.identifier ..
      '" aria-label="Link to this section" data-pagefind-ignore>#</a>'))
  end
  return h
end
