export class Hardware {

    constructor(name:string, id:number) {
        this.name = name;
        this.id = id;
    }

    //variables
    public name: string;
    public id: number;
    public debug: boolean = true;
    time = new Date().getTime();

    //methods
    public log(message?:string) {
        if (this.debug = true) {
            console.log("name: " + this.name + " id: " + this.id + " time: " + this.time + " - " + message);
        }
    }

    public hexlog(int: number, length?: number) {
        this.log(int.toString(16).toUpperCase());
        //console.log(int.toString(16).toUpperCase());
    }
}