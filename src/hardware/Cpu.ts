import { Hardware } from "./Hardware";
import { MMU } from "./MMU";
import { Keyboard } from "./Keyboard";
import { ClockListener } from "./imp/ClockListener";

export class Cpu extends Hardware implements ClockListener{

    constructor() {
        super("Cpu", 0);
        let cpuClockCount;
        for (var i = 0; i < this.program.length; i++) {
            this._MMU.writeMemory(this.program[i], i);
        }
    }

    /* ---variables--- */
    //Calls the MMU and Keyboard
    private _MMU = new MMU();
    private KB = new Keyboard();

    //To count the amount of times the clock pulses
    public cpuClockCount: number = 0;

    //All registers and flags
    private ACC: number = 0x0;
    private X_Reg: number = 0x0;
    private Y_Reg: number = 0x0;
    private IR: number = 0x0;
    private PC: number = 0x0;
    private Z_Flag: number = 0x01;

    //Keeps track of the steps in the pipeline
    private step: number = 0x00;

    //Keeps the IR to reuse
    private last_IR: number = 0;

    //High and Low order bytes
    private hob: number = 0;
    private lob: number = 0;

    //Tells if the IR has an instruction or no
    private instruction: boolean;
    private load_const: boolean;
    private switch_reg: boolean;
    private reg_mem: boolean;
    private first_grab: boolean = false;
    private prev: boolean = false;
    private double_prev: boolean = false;
    private no_zero: boolean = false;

    //holds the constant data in a variable
    private const_data: number;



    /* ---Objects - Arrays--- */            //Finnish the code : store acc to the correct space with 8D, then EC is going compare that space to the x reg, then A2 is going to load the x reg with 1 to prepare for printing
    private program: number[] = [0xA9, 0x0D, 0xA2, 0x1D, 0xA0, 0x2D, 0xAA, 0xAD, 0x0D, 0x00, 0xA9, 0x0D, 0x8D, 0x16, 0x00, 0xEC, 0x16, 0x00, 0xA2, 0x01, 0xFF];

    private instruction_list: number[] = [0xA9, 0xAD, 0x8D, 0x8A, 0x98, 0x6D, 0xA2, 0xAE, 0xAA, 0xA0, 0xAC, 0xA8, 0xEA, 0x00, 0xEC, 0xD0, 0xEE, 0xFF];
    private const_load: number[] = [0xA9, 0xA2, 0xA0];
    private reg_switch: number[] = [0x8A, 0x98, 0xAA, 0xA8];
    private mem_reg: number[] = [0xAD, 0xAE, 0xAC, 0x6D, 0xEE, 0x8D, 0xEC];



    /* ---Methods--- */
    /* End of Fetch Function */
    private fetch() {
        this.IR = this._MMU.readMemory(this.PC);
        this.PC++;
    }
    /* End of Fetch Function */


    /* Start of Decode Function */
    private decode() {
        //Check if this is actually an instruction
        for (var i = 0; i < this.instruction_list.length; i++) {
            if ((this.IR == this.instruction_list[i]) && (this.no_zero == false)) {
                this.instruction = true;
                console.log(10);
            } else if (this.last_IR == this.mem_reg[i]) {
                this.instruction = false;
                console.log(11);
            }
        }
        //What type of instruction
        if (this.instruction === true) {
            //load a constant to "" register
            for (var i = 0; i < this.const_load.length; i++) {
                if (this.IR == this.const_load[i]) {
                    this.load_const = true;
                    this.load_constant();
                }
            }
            //move data through registers
            for (var i = 0; i < this.reg_switch.length; i++) {
                if (this.IR == this.reg_switch[i]) {
                    this.switch_reg = true;
                    this.register_switch();
                }
            }
            //Move data from memory to register and any other opcode that takes from memeory
            for (var i = 0; i < this.mem_reg.length; i++) {
                if (this.IR == this.mem_reg[i]) {
                    this.reg_mem = true;
                    this.no_zero = true;
                    this.mem_to_reg();
                }
            }
            //Branches back x bytes if z-flag = 0
            if (this.IR == 0xD0) {
                if (this.Z_Flag == 0x00) {
                    this.Branch();
                    this.Z_Flag = 0x01;
                }
            }
            //Output what is in y register, or a stored string, starting at a specific address
            if (this.IR == 0xFF) {
                this.output();
            }
        } else if (this.instruction == false) {
            //Handles the act of retrieving data from memory for the functions in mem_reg
            if (this.first_grab == true) {
                this.prev = true;
                if (this.prev == true) {
                    this.mem_to_reg();
                    this.prev = false;
                    this.first_grab = false;
                    this.double_prev = true;
                }
            } else {
                this.mem_to_reg();
                console.log("Finnished");
                this.instruction = true;
                this.last_IR = 0x00;
                this.no_zero = false;
            }
        }
    }
    /* End of Decode Function */



    /* Start of Execution functions */
    //For opcodes that load constants
    private load_constant() {
        if (this.IR == this.const_load[0]) {
            this.fetch();
            this.const_data = this.IR;
            this.ACC = this.const_data;
        } else if (this.IR == this.const_load[1]) {
            this.fetch();
            this.const_data = this.IR;
            this.X_Reg = this.const_data;
        } else if (this.IR == this.const_load[2]) {
            this.fetch();
            this.const_data = this.IR;
            this.Y_Reg = this.const_data;
        }
    }

    //For opcodes that switch registers
    private register_switch() {
        if (this.IR == this.reg_switch[0]) {
            this.ACC = this.X_Reg;
        } else if (this.IR == this.reg_switch[1]) {
            this.ACC = this.Y_Reg;
        } else if (this.IR == this.reg_switch[2]) {
            this.X_Reg = this.ACC;
        } else if (this.IR == this.reg_switch[3]) {
            this.Y_Reg = this.ACC;
        }
    }

    //For opcodes that take from memory and put to a register
    private mem_to_reg() {
        if (this.prev == true) {
            this.hob = this.IR;
            this.prev = false;
        } else if (this.double_prev == true) {
            this.lob = this.IR;
            const temp = "" + this.lob + this.hob;
            const temp_data = this._MMU.readMemory(parseInt(temp));
            this.put_where(temp_data);
        } else if (this.reg_mem == true) {
            this.last_IR = this.IR;
            this.first_grab = true;
            this.reg_mem = false;
        }
    }

    //Branch back x with program counter
    private Branch() {
        this.fetch();
        this.PC = this.PC - this.IR;
    }

    private output() {
        if (this.X_Reg == 0x01) {
            this.log("" + this.Y_Reg);
        } else if (this.X_Reg == 0x02) {
            //Get the addres from the y reg
            //This will take you to a list of numbers or the string to print out
            //you must go through all of them and the output of the string ends when 0x00
        } else if (this.X_Reg == 0x03) {
            //Same thing as the above else - if statement, but you get the address from the next two places in memory, not the y reg
        }
    }

    //Puts the data from memory in the correct register
    private put_where(Dat: number) {
        switch (this.last_IR) {
            case this.mem_reg[0]:
                this.ACC = Dat;
                break;
            case this.mem_reg[1]:
                this.X_Reg = Dat;
                break;
            case this.mem_reg[2]:
                this.Y_Reg = Dat;
                break;
            case this.mem_reg[3]:
                this.ACC = this.ACC + Dat;
                break;
            case this.mem_reg[4]:
                Dat++;
                const temp = "" + this.lob + this.hob;
                const temp_addr = Number(temp);
                this._MMU.writeMemory(Dat, temp_addr);
                break;
            case this.mem_reg[5]:
                const addr = "" + this.lob + this.hob;
                const store_addr = Number(temp);
                this._MMU.writeMemory(this.ACC, temp_addr);
                break;
            case this.mem_reg[6]:
                if (this.X_Reg == Dat) {
                    this.Z_Flag = 0x00;
                }
                break;
        }
    }
    /* End of Execution functions */



    /*Pipline*/
    private pipeline() {
        switch (this.step) {
            case 1:
                this.fetch();
                this.step = 2;
                break;
            case 2:
                this.decode();
                console.log(1);
                this.step = 1;
                break;
            case 3:
                this.KB.keystroke();
                break;
            default:
                this.fetch();
                this.step = 2;
                break;
        }
    }

    pulse() {
        this.cpuClockCount = this.cpuClockCount++;
        this.pipeline();
        this.log(" PC: " + this.PC + " ACC: " + this.ACC + " X_Reg: " + this.X_Reg + " Y_Reg: " + this.Y_Reg + " Z_Flag: " + this.Z_Flag + " I_Reg: " + this.IR);
    }
}
