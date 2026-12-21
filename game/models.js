/* Fable Project 3D model list. Diner3D reads this to find rigged characters and props.
   See assets/README.md for how to export from Meshy and add files here. */
window.FABLE_MODELS={
 /* rigged people: any GLB with the Meshy humanoid skeleton (Hips, Spine, LeftUpLeg, RightArm, ...)
    and a walk clip. Optional per model: scale (multiplies the auto height), walk (clip name), staff:true. */
 people:[
  {file:'assets/people/afro-caribbean-beachgoer.glb',name:'Afro Caribbean Beachgoer'},
  {file:'assets/people/afro-chic-sunbather.glb',name:'Afro Chic Sunbather'},
  {file:'assets/people/afro-latina-skater.glb',name:'Afro Latina Skater'},
  {file:'assets/people/beach-runner-athlete.glb',name:'Beach Runner Athlete'},
  {file:'assets/people/boardwalk-guy.glb',name:'Boardwalk Guy'},
  {file:'assets/people/brooklyn-streetwear.glb',name:'Brooklyn Streetwear'},
  {file:'assets/people/coastal-linen-stylist.glb',name:'Coastal Linen Stylist'},
  {file:'assets/people/east-asian-street-style.glb',name:'East Asian Street Style'},
  {file:'assets/people/harlem-musician.glb',name:'Harlem Musician'},
  {file:'assets/people/nyc-fashionista.glb',name:'NYC Fashionista'},
  {file:'assets/people/queens-foodie.glb',name:'Queens Foodie'},
  {file:'assets/people/uptown-designer.glb',name:'Uptown Designer'}
 ],
 /* props: key -> GLB that replaces a built-in placeholder shape, e.g. booth:'assets/props/booth.glb'.
    Keys: table chair stool booth counter pass plant palm shelf oven display lantern fan register coffee crate surf */
 props:{}
};
