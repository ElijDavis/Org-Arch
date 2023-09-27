// import statements for hardware
import { Cpu } from "./hardware/Cpu";
import { Hardware } from "./hardware/Hardware";
import { Memory } from "./hardware/Memory";
import { Clock } from "./hardware/Clock";


/*
    Constants
 */
// Initialization Parameters for Hardware
// Clock cycle interval
const CLOCK_INTERVAL= 500;               // This is in ms (milliseconds) so 1000 = 1 second, 100 = 1/10 second
                                        // A setting of 100 is equivalent to 10hz, 1 would be 1,000hz or 1khz,
                                        // .001 would be 1,000,000 or 1mhz. Obviously you will want to keep this
                                        // small, I recommend a setting of 100, if you want to slow things down
                                        // make it larger.


export class System extends Hardware {

    private _CPU : Cpu = null;
    public running: boolean = false;

    public memory = new Memory();
    public clock = new Clock(CLOCK_INTERVAL);

    constructor() {
        super("System", 0);
        this._CPU = new Cpu();
        /*
        Start the system (Analogous to pressing the power button and having voltages flow through the components)
        When power is applied to the system clock, it begins sending pulses to all clock observing hardware
        components so they can act on each clock cycle.
         */
        this.startSystem();
    }

    public startSystem(): boolean {
        //created upon start of the system
        this.memory.log("created");
        this.log("created");
        this._CPU.log("created");
        this.clock.log("created");
        this.memory.Display(20);
        this.clock.setTracker(this.memory);
        this.clock.setTracker(this._CPU);
        this.clock.startclock(CLOCK_INTERVAL);
        return true;
    }

    public stopSystem(): boolean {

        return false;

    }
}

let system: System = new System();

        /*

        constructor(){
            interval( () => {
                
            }, 1000)
        }

        */