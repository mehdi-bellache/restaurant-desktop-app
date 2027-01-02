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


export function setupSendToKitchenButton() : void{
  const orderKitchen = document.querySelector<HTMLButtonElement>('.js-order-kitchen');
  if(orderKitchen){
    const oldText = orderKitchen.textContent ;
    orderKitchen.addEventListener('click', async function(){
      orderKitchen.disabled = true ;
      orderKitchen.textContent = 'Sending...';
      const results : PrintResult[] = await window.api.sendToKitchen();
      if(results.length === 0){
        let toastContainer = document.querySelector('.js-toast-container') ;
        if(toastContainer)
          createFailedToast(toastContainer, {printer : "Kitchen", success : false, error : "No printer is attached to kitchen."});
      }
      else{
        results.forEach(result =>{
          createToast(result);
        })
      }
      orderKitchen.disabled = false ;
      orderKitchen.textContent = oldText;
    })
  }
}

function createToast(message : PrintResult){
  let toastContainer = document.querySelector('.js-toast-container') ;
  if(toastContainer){
    if(message.success){
      createSuccessfulToast(toastContainer, message);
    }
    else{
      createFailedToast(toastContainer, message);
    }
  }
}

function createSuccessfulToast(toastContainer : Element, message : PrintResult) : void{
  const span = document.createElement("span");
  span.textContent = `${message.printer}: ticket sent`;
  span.className = `toast successful-toast js-toast`;
  toastContainer.append(span);
  setTimeout(function(){
    span.remove();
  }, 3000);
}

function createFailedToast(toastContainer : Element, message : PrintResult) : void{
  const span = document.createElement("span");
  // ?? triggers only on null or undefined.
  span.textContent = `${message.printer}: failed to send (${message.error ?? 'Unknown error'})`;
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


export function setupPay() : void {
  const orderPay = document.querySelector<HTMLElement>('.js-order-pay');
  
  orderPay?.addEventListener('click', () => {
    const paymentModal = document.querySelector<HTMLElement>('.js-payment-modal');
    paymentModal?.classList.remove("hide-element");
    const paymentConfirmation = document.querySelector('.js-payment-confirmation') as HTMLElement;
    if(paymentConfirmation){
      paymentConfirmation.innerHTML = ``;
    }
  })

  setupCancelPayment();
  setupCardPayment();
  setupCashPayment();
}

function setupCancelPayment(){
  const cancelButton = document.querySelector<HTMLElement>('.js-cancel-btn');
  cancelButton?.addEventListener('click', () =>{
    const paymentModal = document.querySelector<HTMLElement>('.js-payment-modal');
    paymentModal?.classList.add("hide-element");

  })
}

function setupCashPayment(){
  const cashButton = document.querySelector('.js-cash-btn') as HTMLElement;
  cashButton?.addEventListener('click', () =>{
    const paymentConfirmation = document.querySelector('.js-payment-confirmation') as HTMLElement;
    if(paymentConfirmation){
      paymentConfirmation.innerHTML = generatePaymentConfirmation("Cash");
      setupBackPayment();
    }
  })
  
}

function setupCardPayment(){
  const cardButton = document.querySelector('.js-card-btn') as HTMLElement;
  cardButton?.addEventListener('click', () =>{
    const paymentConfirmation = document.querySelector('.js-payment-confirmation') as HTMLElement;
    if(paymentConfirmation){
      paymentConfirmation.innerHTML = generatePaymentConfirmation("Card");
      setupBackPayment();
    }
  })

}

function generatePaymentConfirmation(paymentMethod : string) : string{
  const container = document.querySelector('.js-order-total-price') as HTMLElement;
  return `
    <h2 class="confirmation-title"> You selected ${paymentMethod}, Please confirm the payment of ${container.textContent}</h2>
    <div class="confirmation-btns">
      <button class="confirmation-btn confirm-btn js-confirm-btn">Confirm</button>
      <button class="confirmation-btn back-btn js-back-btn">Back</button>
    </div>
  `;
}

function setupBackPayment(){
  const backButton = document.querySelector('.js-back-btn') as HTMLElement;
  backButton.addEventListener('click', () => {
    const paymentConfirmation = document.querySelector('.js-payment-confirmation') as HTMLElement;
    if(paymentConfirmation){
      paymentConfirmation.innerHTML = ``;
    }
  })
}


function setupConfirmPayment(){
  const confirmButton = document.querySelector('.js-confirm-btn') as HTMLElement;
  confirmButton.addEventListener('click', () => {
    document.querySelector('.js-payment-done')
    generatePaymentDone();
  })
}

function generatePaymentDone() : string{
  return `
    <h2 class="payment-done-title">Payment Confirmed !</h2>
    <div class="payment-done-btns">
      <button class="done-btn print-btn js-print-btn">Print Ticket</button>
      <button class="done-btn return-btn js-return-btn">Return to main menu</button>
    </div>
  `;
}

// when confirming two button will be shown, all the other buttons should be desactivated
// it's not good to try and desactivate all the buttons
// maybe it's better to hide all the buttons.

// function generate

// the message should be :
// Payment confirmed 
// button one : Print ticket.
// button two : return to

// <div class="payment-done">
//     <h2 class="payment-done-title">Payment Confirmed!</h2>
//     <div class="payment-done-btns">
//       <button class="done-btn print-btn js-print-btn">Print Ticket</button>
//       <button class="done-btn return-btn js-return-btn">Return to main menu</button>
//     </div>
//   </div>