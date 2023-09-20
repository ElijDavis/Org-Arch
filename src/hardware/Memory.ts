import { Hardware } from "./Hardware";
import { ClockListener } from "./imp/ClockListener";

export class Memory extends Hardware implements ClockListener{

    constructor() {
        super("Memory", 0);
        //let address = this.address;
    }
    //Variables
    private address: number[] = [0x00, 0x00];

    //Methods
    public Display(length: number) {
        for (let i = 0; i < length; i++) {
            console.log(this.address[i] = this.address[i-1] + 0x01);
            //console.log(this.address[i]);
        }
        //this.hexlog(address);
    }

    pulse() {
        this.log("recieved clock pulse");
    }
}