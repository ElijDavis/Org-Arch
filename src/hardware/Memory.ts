import { Hardware } from "./Hardware";

export class Memory extends Hardware {

    constructor() {
        super("Memory", 0);
    }

    public Display(address: number) {
        this.hexlog(address, 2);
    }
}