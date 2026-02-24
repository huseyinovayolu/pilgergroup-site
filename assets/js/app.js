(function(){
  const qs = (s, el=document) => el.querySelector(s);
  const qsa = (s, el=document) => Array.from(el.querySelectorAll(s));

  // root language chooser
  const langBtns = qsa("[data-lang]");
  if(langBtns.length){
    langBtns.forEach(btn=>{
      btn.addEventListener("click", ()=>{
        const lang = btn.getAttribute("data-lang");
        localStorage.setItem("pilger_lang", lang);
        window.location.href = `/${lang}/`;
      });
    });
  }

  const rootAuto = qs("[data-root-autolang]");
  if(rootAuto){
    const saved = localStorage.getItem("pilger_lang");
    if(saved && (saved === "en" || saved === "tr")){
      setTimeout(()=>{ window.location.href = `/${saved}/`; }, 250);
    } else {
      const navLang = (navigator.language || "en").toLowerCase();
      const pick = navLang.startsWith("tr") ? "tr" : "en";
      const el = qs("[data-suggested]");
      if(el) el.textContent = pick.toUpperCase();
    }
  }

  // lead form submit
  const form = qs("form[data-lead-form]");
  if(form){
    form.addEventListener("submit", async (e)=>{
      e.preventDefault();
      const status = qs("[data-form-status]");
      if(status){ status.textContent = "Sending…"; status.style.opacity = 0.9; }

      const data = Object.fromEntries(new FormData(form).entries());
      if(data.companyfax){ if(status) status.textContent = "Submitted."; return; }

      try{
        const res = await fetch("/api/lead", {
          method:"POST",
          headers:{ "Content-Type":"application/json" },
          body: JSON.stringify(data)
        });
        if(!res.ok){
          const t = await res.text();
          throw new Error(t || "Request failed");
        }
        form.reset();
        if(status) status.textContent = "Thanks! We’ll email you with next steps.";
      }catch(err){
        if(status) status.textContent = "Couldn’t send right now. Please email us instead.";
        console.error(err);
      }
    });
  }
})();
