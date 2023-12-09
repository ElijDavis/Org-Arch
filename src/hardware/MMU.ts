//import statements
import { Hardware } from "./Hardware";
import { Memory } from "./Memory";
import { Cpu } from "./Cpu";

export class MMU extends Hardware {
    constructor(){
        super("MMU", 0);
    }

    //variables
    private memory = new Memory(6502);
    private program: number[] = [0xA9,0x0D,0xA9,0x1D,0xA9,0x2D,0xA9,0x3F,0xA9,0xFF,0x00];

    //Methods
    /*public writeImmediate(Addr: number, Dat: number){
        this.memory.setMAR(Addr);
        this.memory.setMDR(Dat);
        this.memory.write();
    }*/

    //To set the endians for write back in cpu
    public readHOB(hob: number) {
        const addrStr = this.readMemory(hob).toString();
        const HOB = Number(addrStr.substring(-2));
        return HOB;
    }
    public readLOB(lob: number) {
        const addrStr = this.readMemory(lob).toString();
        const LOB = Number(addrStr.substring(-2));
        return LOB;
    }

    //Write
    public writeMemory(Dat: number, addr: number) {
        this.memory.setMDR(Dat);
        this.memory.setMAR(addr);
        this.memory.write();
    }

    //Read
    public readMemory(addr: number) {
        this.memory.setMAR(addr);
        let data = this.memory.read();
        return data;
        //return this.memory.read();
    }

    public ROM() {

    }

    /*public createProg(){
        this.writeImmediate(0x0000, this.program[0]);
        this.writeImmediate(0x0001, this.program[1]);
        this.writeImmediate(0x0002, this.program[2]);
        this.writeImmediate(0x0003, this.program[3]);
        this.writeImmediate(0x0004, this.program[4]);
        this.writeImmediate(0x0005, this.program[5]);
        this.writeImmediate(0x0006, this.program[6]);
        this.writeImmediate(0x0007, this.program[7]);
        this.writeImmediate(0x0008, this.program[8]);
        this.writeImmediate(0x0009, this.program[9]);
        this.writeImmediate(0x000A, this.program[10]);
        this.memory.memoryDump(0x0000,0x000F);
    }*/
}