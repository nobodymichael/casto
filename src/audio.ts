let ctx:AudioContext,master:GainNode,motor:OscillatorNode,volume:GainNode
export function sound(){
 if(ctx){ctx.resume();return}
 ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination)
 let echo=ctx.createDelay(),gain=ctx.createGain();echo.delayTime.value=.15;gain.gain.value=.18;master.connect(echo).connect(gain).connect(ctx.destination)
 motor=ctx.createOscillator();volume=ctx.createGain();volume.gain.value=0;motor.connect(volume).connect(master);motor.start()
}
export function tone(f:number,d=.12){if(!ctx)return;let o=ctx.createOscillator(),v=ctx.createGain();o.type='triangle';o.frequency.value=f;v.gain.value=.3;v.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+d);o.connect(v).connect(master);o.start();o.stop(ctx.currentTime+d)}
export function engine(speed:number,lifting:boolean,level:number){if(!ctx)return;master.gain.value=level;volume.gain.value=lifting?.06:Math.abs(speed)*.025;motor.frequency.value=lifting?410:90+Math.abs(speed)*90}
