import { Hardware } from "./Hardware";
import { ClockListener } from "./imp/ClockListener";

export class Memory extends Hardware implements ClockListener{
    constructor(totalSpace: number) {
        super("Memory", 0);
        this.totalSpace = totalSpace;
        this.memory = new Array(this.totalSpace).fill(0x00);
        this.address = new Array(this.totalSpace).fill(0x00);
    }
    //Variables
    private totalSpace: number = 5602;
    private address: number[] = [];
    private memory: number[] = [];

    private mar: number = 0x0000;
    private mdr: number = 0x00;

    //Methods
    public Display(length: number) {
        for (let j = 0; j < length; j++) {
            this.address[length];
            this.address[j + 1] = this.address[j] + 1;
            this.hexlog(this.address[j],4);
        }
    }

    public reset() {
        this.mdr = 0x00;
        this.mar = 0x0000;
        this.memory.fill(0x00);
    }

    public read() {
        return this.mdr = this.memory[this.mar];
    }

    public write() {
        this.memory[this.mar] = this.mdr;
    }
        //getters and setters
    public getMDR() {
        return this.mdr;
    }
    public setMDR(Dat: number) {
        this.mdr = Dat;
    }
    public getMAR(Dat: number) {
        //return this.mar = this.memory[Dat];
        return this.mar;
    }
    public setMAR(Addr: number) {
        this.mar = Addr;
    }

    public memoryDump(start: number, end: number) {
        this.log("---------------------");
        this.log("Memory Dump:");
        this.log("");
        for(let i = start; i <= end; i++ ){
            const data = this.memory[i].toString(16).toUpperCase().padStart(2,'0');
            this.address[i+1] = this.address[i] + 1;
            const addr = this.address[i].toString(16).toUpperCase().padStart(4,'0');
            this.log("Addr: " + addr + " | " + "Dat: " + data);
        }
        this.log("");
        this.log("Memory Dump: Complete");
        this.log("---------------------");
    }

    pulse() {
        this.log("Clock pulse recieved");
    }
}