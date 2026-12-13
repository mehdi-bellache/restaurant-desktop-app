declare global {
  interface Window {
    api : {sendToKitchen : () => any}
  }
}


// apres que le boutton soit disabled je dois changer le style du boutton et meme je peux changer le text du boutton.
// value ="disable" disabled
export function setupSendToKitchenButton() : void{
  const orderKitchen = document.querySelector<HTMLElement>('.js-order-kitchen');
  if(orderKitchen){
    orderKitchen.addEventListener('click', async function(){
      // orderKitchen.disabled = true ;
      const result = await window.api.sendToKitchen();
      createToast(result);
    })
  }
}

// I can create two sub functions one is createSuccessfulToast and the other one is createFailedToast.
// for the failed toast when it will be clicked i should delete it.

function createToast(message : any){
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


function createFailedToast(toastContainer : Element, message : any) : void{
  const span = document.createElement("span");
  span.textContent = `Printing is failed, Reason : ${message.failedReason}`;
  span.className = `toast failed-toast js-toast`;
  toastContainer.append(span);
} 

export function setupToasts(){
  const toasts = document.querySelectorAll<HTMLElement>('.js-toast');
  if(toasts){
    toasts.forEach((toast) =>{
      toast.addEventListener('click', () =>{
        toast.remove();
      })
    })
  }
}