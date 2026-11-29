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
      console.log(result);
      
    })
  }
}