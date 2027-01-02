function generateMenuTypeHTML(menuType : string) : string{
    return ` <button class="menu-type-btn js-type-btn">${menuType}</button> `;
}

function generateMenuTypesHTML(menuTypes : string[]) : string{
    let menuTypesHTML: string = '';
    menuTypes.forEach(menuType => menuTypesHTML += generateMenuTypeHTML(menuType));
    return menuTypesHTML;
}

export function renderMenuTypes(menuTypes : string[]) : void{
    const container = document.querySelector('.js-menu-types') as HTMLElement ;
    if(container){
        container.innerHTML = generateMenuTypesHTML(menuTypes);
    }

}