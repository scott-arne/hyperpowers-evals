test('filterBar keeps every non-empty kept value', () => {
  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc', env: undefined } });
  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc"><\/form>$/);
  assert.doesNotMatch(html, /name="env"/);
});
