import { escapeSpecialChars, escapeAllStrings, unEscapeSpecialChars } from './utils'

const SPECIAL_CHARS = [
    '-',
    ',',
    '.',
    '<',
    '>',
    '{',
    '}',
    '[',
    ']',
    '"',
    "'",
    ':',
    ';',
    '!',
    '@',
    '#',
    '$',
    '%',
    '^',
    '&',
    '*',
    '(',
    ')',
    '+',
    '=',
    '~',
    '|'
]

// buildQuery() escapes every filter value before joining them with an unescaped pipe, which
// RediSearch reads as the OR operator between tag alternatives.
const buildMetadataFilter = (filter: string[]) => filter.map(escapeSpecialChars).join('|')

describe('escapeSpecialChars', () => {
    it.each(SPECIAL_CHARS)('escapes %s', (char) => {
        expect(escapeSpecialChars(char)).toBe(`\\${char}`)
    })

    it('leaves plain values untouched', () => {
        expect(escapeSpecialChars('hello world 123')).toBe('hello world 123')
    })
})

describe('unEscapeSpecialChars', () => {
    it.each(SPECIAL_CHARS)('restores %s', (char) => {
        expect(unEscapeSpecialChars(escapeSpecialChars(char))).toBe(char)
    })

    it('round-trips a value carrying every special character', () => {
        const value = SPECIAL_CHARS.join('')
        expect(unEscapeSpecialChars(escapeSpecialChars(value))).toBe(value)
    })
})

describe('metadata filter values', () => {
    it('keeps a pipe inside a value literal instead of turning it into an OR separator', () => {
        expect(buildMetadataFilter(['foo | bar'])).toBe('foo \\| bar')
    })

    it('still uses the pipe as the OR separator between values', () => {
        expect(buildMetadataFilter(['foo | bar', 'baz'])).toBe('foo \\| bar|baz')
    })

    it('survives the store/read round trip of a value containing a pipe', () => {
        const stored = escapeSpecialChars('foo | bar')
        expect(unEscapeSpecialChars(stored)).toBe('foo | bar')
    })
})

describe('escapeAllStrings', () => {
    it('escapes nested string metadata, including pipes', () => {
        const metadata = { a: 'x|y', nested: { b: 'p|q' }, n: 3, empty: null }
        escapeAllStrings(metadata)
        expect(metadata.a).toBe('x\\|y')
        expect(metadata.nested.b).toBe('p\\|q')
        expect(metadata.n).toBe(3)
        expect(metadata.empty).toBeNull()
    })
})
