console.log("Email Writer Extension - Content Script Loaded");

function findComposeToolbar(){
    const selectors = [
        '.btC',
        '.aDh',
        '[role="toolbar"]',  // Fixed: added missing quote
        '.gU.Up'
    ];
    
    for (const selector of selectors) {  // Fixed: changed 'selectors' to 'selector'
        const toolbar = document.querySelector(selector);  // Fixed: changed 'Content' to 'toolbar'
        if(toolbar){
            return toolbar;  // Fixed: removed ',innerText.trim()' and just return toolbar
        }
    }
    return null;  // Fixed: moved return null outside the loop
}

function getEmailContent(){
    const selectors = [
        '.h7',
        '.a3s.aiL',
        '.gmail_quote',
        '[role="presentation"]'
    ];
    
    for (const selector of selectors) {  // Fixed: changed 'selectors' to 'selector'
        const content = document.querySelector(selector);  // Fixed: changed 'toolbar' to 'content'
        if(content){
            return content.innerText || content.textContent || '';  // Fixed: return the text content
        }
    }
    return '';  // Fixed: moved return outside the loop
}

function createAIButton(){
    const button = document.createElement('div');
    button.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3';
    button.style.marginRight = '8px';
    button.innerHTML = 'AI Reply';
    button.setAttribute('role', 'button');
    button.setAttribute('data-tooltip', 'Generate AI Reply');
    return button;
}

function injectButton(){
    const existingButton = document.querySelector('.ai-reply-button');
    if(existingButton) {
        existingButton.remove();
    }
    
    const toolbar = findComposeToolbar();

    if(!toolbar){  // Fixed: added ! to check if toolbar NOT found
        console.log("Toolbar not found");
        return;
    }
    
    console.log("Toolbar found");
    const button = createAIButton();
    button.classList.add('ai-reply-button');

    button.addEventListener('click', async () => {
        try {
            button.innerHTML = 'Generating....';
            button.disabled = true;

            const emailContent = getEmailContent();
            const response = await fetch('http://localhost:8080/api/email/generate', {
                method: 'POST',  // Fixed: changed 'mathod' to 'method'
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    emailContent: emailContent,
                    tone: "professional"
                })
            });
            
            if(!response.ok){
                throw new Error('API REQUEST FAILED');
            }
            
            const generatedReply = await response.text();
            const composeBox = document.querySelector('[role="textbox"][g_editable="true"]');  // Fixed: changed 'ComposeBox' to 'composeBox'

            if(composeBox){
                composeBox.focus();
                document.execCommand('insertText', false, generatedReply);
            } else {
                console.error('Compose box was not found');  // Fixed: capitalized error message
            }
        } catch(error) {
            console.error('Failed to generate reply:', error);  // Fixed: added error to console
        } finally {
            button.innerHTML = 'AI Reply';
            button.disabled = false;
        }
    });

    toolbar.insertBefore(button, toolbar.firstChild);
}

const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        const addedNodes = Array.from(mutation.addedNodes);
        const hasComposeElements = addedNodes.some(node => 
            node.nodeType === Node.ELEMENT_NODE &&
            (node.matches('.aDh,.btC,[role="dialog"]') || node.querySelector('.aDh,.btC,[role="dialog"]'))
        );

        if (hasComposeElements) {
            console.log("Compose Window Detected");
            setTimeout(injectButton, 500);
        }
    }
});

observer.observe(document.body, {
    childList: true,
    subtree: true
});