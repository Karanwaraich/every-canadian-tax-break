/* Direct links to a filing message work on first load and after in-page jumps. */
(() => {
  const cards=[...document.querySelectorAll('details.fs-status')];
  function reveal(){
    const target=cards.find(d=>'#'+d.id===location.hash);
    if(target)target.open=true;
  }
  reveal();
  window.addEventListener('hashchange',reveal);
  let opened;
  window.addEventListener('beforeprint',()=>{opened=cards.filter(c=>c.open);if(!opened.length)cards.forEach(c=>c.open=true);});
  window.addEventListener('afterprint',()=>{if(opened?.length===0)cards.forEach(c=>c.open=false);});
})();
