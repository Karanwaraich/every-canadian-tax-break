/* Copy only the visible, fixed prompt. The guide itself is an ordinary link. */
(() => {
  'use strict';
  function init() {
    const publicPrompt = document.getElementById('agentprompt');
    if (publicPrompt) {
      for (const link of document.querySelectorAll('a[data-copy-agent-link]')) {
        link.addEventListener('click', async () => {
          // Follow the ordinary link even if the browser blocks the clipboard.
          const status = document.getElementById('copystatus');
          try {
            await navigator.clipboard.writeText(publicPrompt.textContent);
            if (status) status.textContent = "Consigne copiée. Collez-la dans la nouvelle conversation.";
          } catch {
            if (status) status.textContent = "Sélectionnez et copiez la consigne sur cette page, puis collez-la dans votre conversation.";
          }
        });
      }
    }

    for (const root of document.querySelectorAll('[data-agent-invite]')) {
      if (root.dataset.inviteReady) continue;
      const prompt=root.querySelector('[data-invite-prompt]'),button=root.querySelector('[data-invite-copy]'),status=root.querySelector('[data-invite-status]');
      if (!prompt || !button || !status) continue;
      let attempt=0;
      const selectPrompt=()=>{
        try {
          prompt.focus();
          const selection=window.getSelection(), range=document.createRange();
          range.selectNodeContents(prompt);
          selection.removeAllRanges(); selection.addRange(range);
          return selection.toString()===prompt.textContent;
        } catch { return false; }
      };
      button.addEventListener('click',async()=>{
        const thisAttempt=++attempt;
        status.textContent='';
        try {
          await navigator.clipboard.writeText(prompt.textContent);
          if (thisAttempt===attempt) status.textContent="Texte copié. Collez-le dans ChatGPT ou Claude. Si l’outil ne peut pas ouvrir le lien, collez plutôt le guide en texte.";
        } catch {
          if (thisAttempt!==attempt) return;
          status.textContent=selectPrompt()
            ?"Impossible de copier automatiquement. La consigne est sélectionnée. Copiez-la, puis collez-la dans votre outil d’IA."
            :"Impossible de copier automatiquement. Sélectionnez la consigne ci-dessus et utilisez la commande Copier de votre appareil.";
        }
      });
      root.dataset.inviteReady='1';
      button.hidden=false;
    }
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
