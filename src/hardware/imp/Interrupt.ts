export interface Interrupt {
	interrupt(): void;
}
//Interrupt is going to:
// - save all registers currently happening - 
//   - this should only occur when an instruction is complete
//   - so when after the first order byte is grabed an interrupt shouldn't happen
//   * As a side note, because of how you set up cpu.ts and the mem_to_reg you're going to have to fix it and call fetch in mem_to_reg
// - when the interrupt happens - 
//   - a flag/register/signal is going to have to be set to tell if there is an interrupt
//     - The if-else statement that will have the true or false boolean for the interrupt will occur first in the pipline function
//   - when that happens check if the program is grabing another instruction or grabbing a constant or endian bytes
//   - then set the step to the appropriate number which is going to be 3 in my case
//     - this will set the switch to execute the interrupt
// - when the interrupt occurs - 
//   - you have to have a stack created in the interrupt controller that:
//     - will have the current program and put in another program when needed
//     - the second program when needed will sit in the keyboard class
//   - the program that interrupted will be called and put into the stack
//     - you need either a switch statement or some if-else statemenets to discern which program to execute
//   - when done,the registers will have to be reset to what they were previously, then continue with the rest of the code
// - this souldn't directly change memory because it will throught the program counter and the memory array out of sync
// - the ISR and the current program shoudl be put into a stack which doesn't interfer with the current processes