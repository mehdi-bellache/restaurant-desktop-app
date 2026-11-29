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

function createToast(message : any){
  let toastContainer = document.querySelector('.js-toast-container') ;
  const span = document.createElement("span");
  if(toastContainer){
    console.log(message.success);
    if(message.success){
      span.textContent = `Printing is successful`;
      span.className = `toast successful-toast`;
      toastContainer.append(span);
      setTimeout(function(){
        span.remove();
      }, 3000);
    }
    else{
      span.textContent = `Printing is failed, Reason : ${message.failedReason}`;
      span.className = `toast failed-toast`;
      toastContainer.append(span);
    }
  }

}