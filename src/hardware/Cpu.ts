import { Hardware } from "./Hardware";
import { ClockListener } from "./imp/ClockListener";

export class Cpu extends Hardware implements ClockListener{

    constructor() {
        super("Cpu", 0);
        let cpuClockCount;
    }
    //variables
    public cpuClockCount: number = 0;

    //Methods
    pulse() {
        this.cpuClockCount = this.cpuClockCount++;
        this.log("recieved clock pulse - CPU Clock Count: " + this.cpuClockCount++)
    }
}
