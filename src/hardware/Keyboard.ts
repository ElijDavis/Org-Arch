import { Hardware } from "./Hardware";
import { Interrupt } from "./imp/Interrupt";
export class Keyboard extends Hardware implements Interrupt {
    constructor() {
        super("Keyboard", 0);
    }
    /* Variables */
    //private interruptController = new InterruptController();
    private IRQ: number = 0x01;
    private active: boolean = false;

    /* Objects - Arrays */

    /* Methods */

    //this function does not work because std.setRawMode() is apparently not a function
    //when researching reasons why it may be because of a child_process property
    //other wise I tried setting the child_process to false, but wasn't able to access/find it
    private monitorKeys() {
        this.active = true;
        /*
        character stream from stdin code (most of the contents of this function) taken from here
        https://stackoverflow.com/questions/5006821/nodejs-how-to-read-keystrokes-from-stdin
        This takes care of the simulation we need to do to capture stdin from the console and retrieve the character.
        Then we can put it in the buffer and trigger the interrupt.
         */
        var stdin = process.stdin;
        // without this, we would only get streams once enter is pressed
        /*stdin.setRawMode(true);*/
        // resume stdin in the parent process (node app won't quit all by itself
        // unless an error or process.exit() happens)
        stdin.resume();
        // i don't want binary, do you?
        //stdin.setEncoding( 'utf8' );
        stdin.setEncoding(null);
        stdin.on('data', function (key) {
            //let keyPressed : String = key.charCodeAt(0).toString(2);
            //while(keyPressed.length < 8) keyPressed = "0" + keyPressed;
            let keyPressed: String = key.toString();
            this.log("Key pressed - " + keyPressed);
            // ctrl-c ( end of text )
            // this let's us break out with ctrl-c
            if (key.toString() === '\u0003') {
                process.exit();
                this.active = true;
            }
            // write the key to stdout all normal like
            //process.stdout.write( key);
            // put the key value in the buffer
            this.outputBuffer.enqueue(keyPressed);
            // set the interrupt!
            this.interruptController.acceptInterrupt(this);
            // .bind(this) is required when running an asynchronous process in node that wishes to reference an
            // instance of an object.
        }.bind(this));
    }

    public keystroke() {
        this.monitorKeys();
    }

    interrupt() {
        return this.active;
    }

    public getIRQ() {
        return this.IRQ;
    }
}