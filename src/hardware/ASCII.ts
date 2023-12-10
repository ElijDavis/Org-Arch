export class ASCII {
    /* Variables */
    private index_no: number = 0x20;

    /* Objects - Arrays */
    private letter_convert: string[] = [" ", "!", '"', "#", "$", "%", "&", "'", "(", ")", "*", "+", ",", "-", ".", "/",
                                        "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ":", ";", "<", "=", ">", "?",
                                        "@", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O",
                                        "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "[", " \ ", "]", "^", "_",
                                        "`", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "o",
                                        "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z", "{", "|", "}", "~"];

    /* Methods */
    public convert(Data: number) {
        const letter = Data - this.index_no;
        return this.letter_convert[letter];
    }
}