import {Hardware} from "./Hardware";
import { ClockListener } from "./imp/ClockListener";

export class Clock extends Hardware{
	constructor(time){
		super("Clock", 0);
		setInterval(() => {
			this.log("hello");
		},time)
	}
	//variables
	private tracker: ClockListener[] = [];

	//methods
	public setTracker():void {
		
	}
}
