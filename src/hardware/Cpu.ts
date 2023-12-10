import { Hardware } from "./Hardware";
import { MMU } from "./MMU";
import { ASCII } from "./ASCII";
import { InterruptController } from "./InterruptController";
import { ClockListener } from "./imp/ClockListener";


export class Cpu extends Hardware implements ClockListener {

    constructor() {
        super("Cpu", 0);
        let cpuClockCount;
        for (var i = 0; i < this.my_new_program.length; i++) {
            this._MMU.writeMemory(this.my_new_program[i], i);
        }
    }

    /* ---variables--- */
    //Calls the MMU and Keyboard
    private _MMU = new MMU();
    private IC = new InterruptController();
    private ASCII = new ASCII();

    //To count the amount of times the clock pulses
    public cpuClockCount: number = 0;

    //All registers and flags
    private ACC: number = 0x0;
    private X_Reg: number = 0x0;
    private Y_Reg: number = 0x0;
    private IR: number = 0x0;
    private PC: number = 0x00;
    private Z_Flag: number = 0x01;

    //Keeps track of the steps in the pipeline
    private step: number = 0x00;

    //Keeps the IR to reuse
    private last_IR: number = 0;

    //High and Low order bytes
    private hob: number = 0;
    private lob: number = 0;

    //Stores string taken from memory
    private str_from_mem: string;

    //Tells if the IR has an instruction or no
    private instruction: boolean;
    private load_const: boolean;
    private switch_reg: boolean;
    private reg_mem: boolean;
    private first_grab: boolean = false;
    private prev: boolean = false;
    private double_prev: boolean = false;
    private no_zero: boolean = false;
    private get_string: boolean = false;

    //holds the constant data in a variable
    private const_data: number;



    /* ---Objects - Arrays--- */            //Finnish the code : store acc to the correct space with 8D, then EC is going compare that space to the x reg, then A2 is going to load the x reg with 1 to prepare for printing
    private program: number[] = [0xA9, 0x0D, 0xA2, 0x1D, 0xA0, 0x2D, 0xAA, 0xAD, 0x0D, 0x00, 0xA9, 0x0D, 0x8D, 0x16, 0x00, 0xEC, 0x16, 0x00, 0xA2, 0x01, 0xFF];
    private my_program: number[] = [0xA9, 0x05, 0x8D, 0x40, 0x00, 0xA9, 0x01, 0x8D, 0x41, 0x00, 0xA8, 0xA2, 0x01, 0xFF,
        0x6D, 0x41, 0x00, 0xAA, 0xEC, 0x40, 0x00, 0xD0, 0xF3, 0x00];
    private my_new_program: number[] = [0xA9, 0x0D, 0x8D, 0x16, 0x00, 0xEE, 0x16, 0x00, 0xA2, 0x01, 0xFF];

    private instruction_list: number[] = [0xA9, 0xAD, 0x8D, 0x8A, 0x98, 0x6D, 0xA2, 0xAE, 0xAA, 0xA0, 0xAC, 0xA8, 0xEA, 0x00, 0xEC, 0xD0, 0xEE, 0xFF];
    private const_load: number[] = [0xA9, 0xA2, 0xA0];
    private reg_switch: number[] = [0x8A, 0x98, 0xAA, 0xA8];
    private mem_reg: number[] = [0xAD, 0xAE, 0xAC, 0x6D, 0xEE, 0x8D, 0xEC, 0xFF];
    private reg: number[] = [this.Z_Flag, this.PC, this.IR, this.Y_Reg, this.X_Reg, this.ACC];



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
            } else if (this.last_IR == this.mem_reg[i]) {
                this.instruction = false;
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
                if (this.Z_Flag !== 0x00) {
                    this.Branch();
                    this.Z_Flag = 0x01;
                }
            }
            if (this.IR == 0xEA) {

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
            } else if (this.get_string == true) {
                this.getString();
                this.instruction = true;
                this.last_IR = 0x00;
                this.no_zero = false;
            } else {
                this.mem_to_reg();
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
        if (this.IR !== 0xFF) {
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
        } else if (this.IR == 0xFF) {
            this.last_IR = this.IR;
            if (this.X_Reg == 0x01) {
                this.log("" + this.Y_Reg);
            } else if (this.X_Reg == 0x02) {
                this.last_IR = this.IR;
                this.get_string = true;
            } else if (this.X_Reg == 0x03) {
                //Same thing as the above else - if statement, but you get the address from the next two places in memory, not the y reg
                this.ASCII.convert(this.IR);
            }
        }
    }

    //Branch back x with program counter
    private Branch() {
        this.fetch();
        const neg_hex = 0xFE - this.IR - 1;
        this.PC = this.PC - neg_hex;
    }

    //Supposed get the entire string starting at that address
    private getString() {
        this.PC = this.Y_Reg;
        this.fetch();
        const next_IR = this.IR;
        this.PC = this.PC - 2;
        if (next_IR !== 0x00) {
            this.fetch();
            this.str_from_mem += this.ASCII.convert(this.IR);
        }
        this.get_string = false;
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
                //Both 6D and EE are not registering, but the logic is correct
                this.ACC = this.ACC + Dat;
                break;
            case this.mem_reg[4]:
                Dat++;
                const temp = "" + this.lob + this.hob;
                const temp_addr = Number(temp);
                this._MMU.writeMemory(Dat, temp_addr);
                break;
            case this.mem_reg[5]:
                //Both 6D and EE are not registering, but the logic is correct
                const addr = "" + this.lob + this.hob;
                const store_addr = Number(addr);
                this._MMU.writeMemory(this.ACC, store_addr);
                break;
            case this.mem_reg[6]:
                if (this.X_Reg == Dat) {
                    this.Z_Flag = 0x00;
                }
                console.log(this.mem_reg[6]);
                break;
        }
    }
    /* End of Execution functions */

    private store_reg() {
        for (var i = 0; i < this.reg.length; i++) {
            this.IC.push_reg(this.reg[i]);
        }
    }
    private restore_reg() {
        for (var i = 0; i < this.reg.length; i++) {
            this.reg[i] = this.IC.pop_reg();
        }
    }


    /*Pipline*/
    private pipeline() {
        if (this.IC.check() == false) {
            switch (this.step) {
                case 1:
                    this.fetch();
                    this.step = 2;
                    break;
                case 2:
                    this.decode();
                    this.step = 1;
                    break;
                default:
                    this.fetch();
                    this.step = 2;
                    break;
            }
        } else if (this.IC.check() == true) {
            this.store_reg();
            this.IC.execute();
            //the code in monitor keys doesn't work becuase of the stdin.setRawMode()
            this.restore_reg();
        }
    }

    pulse() {
        this.cpuClockCount = this.cpuClockCount++;
        this.pipeline();
        this.log(" PC: " + this.PC + " ACC: " + this.ACC + " X_Reg: " + this.X_Reg + " Y_Reg: " + this.Y_Reg + " Z_Flag: " + this.Z_Flag + " I_Reg: " + this.IR);
    }
}
