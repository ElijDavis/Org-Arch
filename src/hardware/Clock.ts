import {Hardware} from "./Hardware";
import { ClockListener } from "./imp/ClockListener";

export class Clock extends Hardware{
	constructor(time){
		super("Clock", 0);
		setInterval(() => {
			for (let i = 0; i < this.tracker.length; i++) {
				this.tracker[i].pulse();
			}
		}, time)
	}
	//variables
	private tracker: ClockListener[] = [];

	//methods
	public setTracker(CL:ClockListener) {
		this.tracker.push(CL);
	}
}
