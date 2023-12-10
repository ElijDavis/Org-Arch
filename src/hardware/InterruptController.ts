import { Keyboard } from "./Keyboard";
import { Hardware } from "./Hardware";

export class InterruptController extends Hardware {
    constructor() {
        super("Interrupt Controller", 0);
    }

    /* Variables */
    private keyBoard = new Keyboard();

    /* Objects - Arrays */
    private stack: number[] = [];
    private reg_Stack: number[] = [];
    private executables: number[] = [];

    /* Methods */
    public pop() {
        this.stack.pop();
    }
    public push(instruction: number) {
        this.stack.push(instruction);
    }
    public pop_reg() {
        return this.reg_Stack.pop();
    }
    public push_reg(reg: number) {
        this.reg_Stack.push(reg);
    }

    public execute() {
        for (var i = 0; i < this.executables.length; i++) {
            if (this.keyBoard.getIRQ() == this.executables[i]) {
                this.keyBoard.keystroke();
            }
        }
    }


    public check() {
        if (this.keyBoard.interrupt()) {
            return true;
        } else {
            return false;
        }
    }
}