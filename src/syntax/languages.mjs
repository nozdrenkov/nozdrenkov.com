// Small display grammars for the illustrative languages used in the essays.
const grammar = (name, keywords, comment) => ({
  name,
  scopeName: `source.${name}`,
  patterns: [
    { name: 'comment.line', match: comment },
    { name: 'string.quoted.single', begin: "'", end: "'", patterns: [{ name: 'constant.character.escape', match: '\\\\.' }] },
    { name: 'string.quoted.double', begin: '"', end: '"', patterns: [{ name: 'constant.character.escape', match: '\\\\.' }] },
    { name: 'keyword.control', match: `\\b(${keywords})\\b` },
    { name: 'constant.numeric', match: '\\b[0-9]+(?:\\.[0-9]+)?\\b' },
    { name: 'entity.name.function', match: '\\b[A-Za-z_][A-Za-z_0-9]*(?=\\s*\\()' },
    { name: 'keyword.operator', match: '->|=>|:-|!=|==|>=|<=|[=><|~@]' },
  ],
});
export default [
  grammar('rescript', 'let|switch|Some|None', '//.*$'),
  grammar('logica', 'in', '#.*$'),
  grammar('dreamql', 'import|as|filter|match|sort|to_json|mean', '--.*$'),
];
