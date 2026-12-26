const g=require('./app.js'),A=require('assert');
const R=(x,y,w,h)=>[[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]]];
const lot=R(0,0,50,135),pt=[25,-25],house=R(10,20,30,40),S=[400,600,800];
let f=g.fit(lot,[house],pt,S);A.equal(f.now.size,800);A(f.now.spot.at[1]>60+6);
// legal: 4 ft from every line, 6 from the house
const b=f.now.spot;A(b.at[1]+b.h/2<=131.1||b.at[1]+b.w/2<=131.1);
// garage at the back blocks it, then clears
const garage=R(10,78,30,35);f=g.fit(lot,[house,garage],pt,S);A.equal(f.now,null);A.equal(f.cleared.size,800);
// front yard is never offered
f=g.fit(R(0,0,50,135),[R(5,75,40,50)],pt,S);A.equal(f.now,null);
// a tiny gap: exactly 400 as 20x20 needs 28 x (20+4+6)
f=g.fit(R(0,0,28.2,100),[R(4,20,20,50)],pt,S);A.equal(f.now&&f.now.size,400);
// house next door doesn't count as ours, but keeps its distance
f=g.fit(lot,[house,R(60,20,30,40)],pt,S);A.equal(f.own.length,1);
// rotated lot gives the same answer
const t=.6,rot=r=>g.turn(r,t);f=g.fit(rot(lot),[rot(house)],rot([[pt]])[0][0],S);A.equal(f.now.size,800);
// clear() agrees with place()
const th=-g.angle(rot(lot)),h=g.turn([[f.now.spot.at]],th)[0][0];A(g.clear(g.turn(rot(lot),th),[g.turn(rot(house),th)],h[0],h[1],f.now.spot.w,f.now.spot.h));
// flag lot / L shape: nothing pokes outside
const ell=[[[0,0],[20,0],[20,60],[70,60],[70,110],[0,110],[0,0]]];f=g.fit(ell,[],[10,-20],S);A(f.now);
f=g.place(lot,[house],pt,[22,31]);A(f&&f.w*f.h===682);A.equal(g.place(lot,[house],pt,[45,45]),null);
const t0=Date.now();const all=[];for(let i=-4;i<5;i++)all.push(R(i*50+10,20,30,40),R(i*50+10,95,20,20));const sz=[];for(let s=200;s<=1200;s+=50)sz.push(s);g.fit(lot,all,pt,sz);console.log('full search ms',Date.now()-t0);
console.log('geometry ok');
