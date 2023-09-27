import { Hardware } from "./Hardware";
import { ClockListener } from "./imp/ClockListener";

export class Memory extends Hardware implements ClockListener{

    constructor() {
        super("Memory", 0);
        let address = this.address;
    }
    //Variables
    private address: number[] = [0x00, 0x00];

    //Methods
    public Display(length: number) {
        for (let j = 0; j < length; j++) {
            this.address[length];
            this.address[j + 1] = this.address[j] + 1;
            this.hexlog(this.address[j],4);
        }
    }

    pulse() {
        this.log("recieved clock pulse");
    }
}