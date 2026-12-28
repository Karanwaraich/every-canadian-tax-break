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
            if (status) status.textContent = 'Prompt copied. Paste it into the new chat.';
          } catch {
            if (status) status.textContent = 'Select and copy the prompt on this page, then paste it into your chat.';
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
          if (thisAttempt===attempt) status.textContent='Copied. Paste into ChatGPT or Claude. If it can’t open the link, paste the text guide instead.';
        } catch {
          if (thisAttempt!==attempt) return;
          status.textContent=selectPrompt()
            ?'Automatic copying is unavailable. The prompt is selected. Use your device’s Copy command, then paste it into your AI agent.'
            :'Automatic copying is unavailable. Select the prompt above and use your device’s Copy command.';
        }
      });
      root.dataset.inviteReady='1';
      button.hidden=false;
    }
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
