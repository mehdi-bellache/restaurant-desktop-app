declare global {
  interface Window {
    api : {sendToKitchen : () => Promise<PrintResult[]>}
  }
}

interface PrintResult {
  printer : string,
  success : boolean,
  error? : string
}

// i have to change the mesages that i show (Printing is successful) instead i have to show something like : message.printer : ticket sent

// apres que le boutton soit disabled je dois changer le style du boutton et meme je peux changer le text du boutton.
// value ="disable" disabled
export function setupSendToKitchenButton() : void{
  const orderKitchen = document.querySelector<HTMLElement>('.js-order-kitchen');
  if(orderKitchen){
    orderKitchen.addEventListener('click', async function(){
      // orderKitchen.disabled = true ;
      // const result : PrintResult[] = await window.api.sendToKitchen();
      const results : PrintResult[] = await window.api.sendToKitchen();
      console.log(results);
      results.forEach(result =>{
        createToast(result);
      })
    })
  }
}

function createToast(message : PrintResult){
  let toastContainer = document.querySelector('.js-toast-container') ;
  if(toastContainer){
    if(message.success){
      createSuccessfulToast(toastContainer);
    }
    else{
      createFailedToast(toastContainer, message);
    }
  }
}

function createSuccessfulToast(toastContainer : Element) : void{
  const span = document.createElement("span");
  span.textContent = `Printing is successful`;
  span.className = `toast successful-toast js-toast`;
  toastContainer.append(span);
  setTimeout(function(){
    span.remove();
  }, 3000);
}


function createFailedToast(toastContainer : Element, message : PrintResult) : void{
  const span = document.createElement("span");
  span.textContent = `Printing is failed, Reason : ${message.error}`;
  span.className = `toast failed-toast js-toast`;
  toastContainer.append(span);
} 

export function setupToasts() : void{
  const toastContainer = document.querySelector<HTMLElement>('.js-toast-container');

  toastContainer?.addEventListener('click', (event)=>{
    const toast = (event.target as HTMLElement).closest<HTMLElement>('.js-toast');
    toast?.remove();
  })
}