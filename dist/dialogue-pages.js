// Keep complete lines in the transcript; paginate only their visual presentation.
window.ForestDialogue={
  paginate(text,fits){
    if(!text)return [''];
    const pages=[];let page='';
    for(const word of text.match(/\S+\s*|\s+/g)||[text]){
      if(fits(page+word)){page+=word;continue;}
      if(page){pages.push(page);page='';}
      if(fits(word)){page=word;continue;}
      // Creator edits can include a single unbroken word longer than one page.
      for(const character of Array.from(word)){
        if(page&&!fits(page+character)){pages.push(page);page='';}
        page+=character;
      }
    }
    if(page)pages.push(page);
    return pages;
  }
};
