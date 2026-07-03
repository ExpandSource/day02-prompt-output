// Document Elements & State
document.addEventListener('DOMContentLoaded', () => {
    // Initialise Lucide Icons
    lucide.createIcons();

    // Check server status
    checkServerStatus();

    // Initialize Event Listeners
    initTabs();
    initCharacterCounters();
    initAudienceSelector();
    initSummaryExecutor();
    initClassifyExecutors();
    initCopyButtons();
});

// Templates Data
const TEMPLATES = {
    shipping: "안녕하세요. 주문한지 일주일이 지났는데 아직도 배송 준비 중으로 뜹니다. 다음 주 화요일까지는 꼭 받아야 하니 빨리 확인하고 배송해 주시거나 안 된다면 바로 환불 처리 부탁드립니다. 주문 번호는 20260703-99882입니다.",
    refund: "어제 받은 니트 옷 사이즈가 저한테 너무 큽니다. 미개봉 상태이며 택도 떼지 않았습니다. 단순 변심으로 환불받고 싶어서 반품 신청 접수하려는데 어디서 해야 하는지 알려주세요. 왕복 배송비는 어떻게 결제하면 되나요?",
    defect: "방금 배송 완료 문자를 받고 택배 박스를 뜯어보니 태블릿 PC 화면 액정이 하단부 쪽이 완전히 박살 나서 왔네요. 박스 겉면에도 찌그러진 흔적이 크게 있습니다. 교환 절차가 어떻게 되나요? 급하게 쓸 일이 있는데 빠른 대처 부탁드립니다.",
    account: "아이디를 분실해서 비밀번호 재설정 이메일을 보냈는데 1시간째 스팸메일함까지 다 찾아봐도 이메일 링크가 오지 않습니다. 회원가입한 이메일 주소는 test@naver.com 입니다. 로그인이 안 되어서 쇼핑몰 이용을 전혀 못하고 있어요. 해결 부탁드립니다.",
    other: "이번에 리뉴얼된 홈페이지 디자인이 너무 세련되고 모바일에서 속도도 아주 빨라졌네요! 상담사분들도 예전보다 친절하게 응대해 주셔서 기분이 좋았습니다. 앞으로도 자주 이용하겠습니다. 번창하세요!"
};

// Check Server Status
function checkServerStatus() {
    const dot = document.getElementById('server-status-dot');
    const text = document.getElementById('server-status-text');

    dot.className = 'status-indicator loading';
    text.textContent = '서버 연결 확인 중...';

    // Call a test endpoint, e.g. /api/summary with empty values just to see if it responds or 404/400 (meaning online)
    fetch('/api/summary?text=ping&audience=test')
        .then(response => {
            // Even if it returns bad request or other errors, the server is alive
            dot.className = 'status-indicator online';
            text.textContent = '서버 연결됨';
        })
        .catch(err => {
            console.error("Server connection failed", err);
            dot.className = 'status-indicator error';
            text.textContent = '서버 오프라인';
            showToast('서버와의 연결이 원활하지 않습니다. Spring Boot가 실행 중인지 확인하세요.', 'danger');
        });
}

// Load Template Helper
function loadTemplate(key, tab) {
    const text = TEMPLATES[key] || '';
    if (tab === 'summary') {
        const textarea = document.getElementById('summary-text');
        textarea.value = text;
        triggerInputEvent(textarea);
        showToast('요약용 예시 템플릿이 로드되었습니다.');
    } else if (tab === 'classify') {
        const textarea = document.getElementById('classify-text');
        textarea.value = text;
        triggerInputEvent(textarea);
        showToast('분류용 예시 템플릿이 로드되었습니다.');
    }
}

// Trigger Input Event to update character counter
function triggerInputEvent(element) {
    const event = new Event('input', { bubbles: true });
    element.dispatchEvent(event);
}

// Tabs Navigation Logic
function initTabs() {
    const summaryBtn = document.getElementById('tab-summary-btn');
    const classifyBtn = document.getElementById('tab-classify-btn');
    const summaryTab = document.getElementById('tab-summary');
    const classifyTab = document.getElementById('tab-classify');

    const tabTitle = document.getElementById('current-tab-title');
    const tabDesc = document.getElementById('current-tab-desc');

    summaryBtn.addEventListener('click', () => {
        switchTab(summaryBtn, classifyBtn, summaryTab, classifyTab);
        tabTitle.textContent = '고객 문의 요약 테스트';
        tabDesc.textContent = 'PromptTemplate을 사용하여 고객 문의를 타겟 오디언스에 맞게 자동으로 요약합니다.';
    });

    classifyBtn.addEventListener('click', () => {
        switchTab(classifyBtn, summaryBtn, classifyTab, summaryTab);
        tabTitle.textContent = '고객 문의 분류 테스트 (Structured Output)';
        tabDesc.textContent = 'Spring AI가 제공하는 다양한 구조화 출력 방식을 비교하며 AI 프롬프트를 테스트합니다.';
    });
}

function switchTab(activeBtn, inactiveBtn, activePanel, inactivePanel) {
    activeBtn.classList.add('active');
    inactiveBtn.classList.remove('active');
    activePanel.classList.add('active');
    inactivePanel.classList.remove('active');
}

// Character Counters
function initCharacterCounters() {
    const sText = document.getElementById('summary-text');
    const sCount = document.getElementById('summary-text-count');
    sText.addEventListener('input', () => {
        sCount.textContent = sText.value.length;
    });

    const cText = document.getElementById('classify-text');
    const cCount = document.getElementById('classify-text-count');
    cText.addEventListener('input', () => {
        cCount.textContent = cText.value.length;
    });
}

// Audience Selector
function initAudienceSelector() {
    const chips = document.querySelectorAll('#audience-chips .chip');
    const customInput = document.getElementById('summary-audience-custom');

    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            chips.forEach(c => c.classList.remove('active-chip'));
            chip.classList.add('active-chip');

            const val = chip.getAttribute('data-value');
            if (val === 'custom') {
                customInput.classList.remove('hidden');
                customInput.focus();
            } else {
                customInput.classList.add('hidden');
            }
        });
    });
}

// Prompt Summarize Logic
function initSummaryExecutor() {
    const btnRun = document.getElementById('btn-run-summary');
    const textInput = document.getElementById('summary-text');
    
    // Result panels
    const placeholder = document.getElementById('summary-placeholder');
    const loader = document.getElementById('summary-loader');
    const wrapper = document.getElementById('summary-result-wrapper');
    const resultBox = document.getElementById('summary-result-content');
    
    const audienceMeta = document.getElementById('summary-result-audience');
    const timeMeta = document.getElementById('summary-result-time');
    const btnCopy = document.getElementById('btn-copy-summary');

    btnRun.addEventListener('click', async () => {
        const textValue = textInput.value.trim();
        if (!textValue) {
            showToast('고객 문의 내용을 입력해주세요.', 'warning');
            textInput.focus();
            return;
        }

        // Get selected audience
        const activeChip = document.querySelector('#audience-chips .active-chip');
        let audienceValue = activeChip.getAttribute('data-value');
        if (audienceValue === 'custom') {
            audienceValue = document.getElementById('summary-audience-custom').value.trim();
            if (!audienceValue) {
                showToast('요약 대상을 직접 입력해 주세요.', 'warning');
                document.getElementById('summary-audience-custom').focus();
                return;
            }
        }

        // Set Loading State
        placeholder.classList.add('hidden');
        wrapper.classList.add('hidden');
        btnCopy.classList.add('hidden');
        loader.classList.remove('hidden');
        btnRun.disabled = true;

        try {
            const url = `/api/summary?text=${encodeURIComponent(textValue)}&audience=${encodeURIComponent(audienceValue)}`;
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`Server returned status ${response.status}`);
            }

            const data = await response.text();
            
            // Render Result
            resultBox.textContent = data;
            audienceMeta.textContent = `${audienceValue} 기준`;
            timeMeta.textContent = new Date().toLocaleTimeString();

            loader.classList.add('hidden');
            wrapper.classList.remove('hidden');
            btnCopy.classList.remove('hidden');
            showToast('요약이 완료되었습니다!', 'success');
        } catch (error) {
            console.error(error);
            loader.classList.add('hidden');
            placeholder.classList.remove('hidden');
            showToast(`요약 생성에 실패했습니다: ${error.message}`, 'danger');
        } finally {
            btnRun.disabled = false;
        }
    });
}

// Structured Outputs Logic
function initClassifyExecutors() {
    const textInput = document.getElementById('classify-text');
    
    // API endpoint triggers
    const btnAll = document.getElementById('btn-run-classify-all');
    const btnRaw = document.getElementById('btn-run-classify-raw');
    const btnJson = document.getElementById('btn-run-classify-json');
    const btnObject = document.getElementById('btn-run-classify-object');

    // Run all
    btnAll.addEventListener('click', () => {
        const text = textInput.value.trim();
        if (!text) {
            showToast('분류할 고객 문의 내용을 입력해주세요.', 'warning');
            textInput.focus();
            return;
        }
        runClassifyRaw(text);
        runClassifyJson(text);
        runClassifyObject(text);
    });

    // Run single raw
    btnRaw.addEventListener('click', () => {
        const text = textInput.value.trim();
        if (!text) {
            showToast('분류할 고객 문의 내용을 입력해주세요.', 'warning');
            textInput.focus();
            return;
        }
        runClassifyRaw(text);
    });

    // Run single json
    btnJson.addEventListener('click', () => {
        const text = textInput.value.trim();
        if (!text) {
            showToast('분류할 고객 문의 내용을 입력해주세요.', 'warning');
            textInput.focus();
            return;
        }
        runClassifyJson(text);
    });

    // Run single object
    btnObject.addEventListener('click', () => {
        const text = textInput.value.trim();
        if (!text) {
            showToast('분류할 고객 문의 내용을 입력해주세요.', 'warning');
            textInput.focus();
            return;
        }
        runClassifyObject(text);
    });
}

// 1. Raw Text Classification API
async function runClassifyRaw(text) {
    const card = document.getElementById('card-classify-raw');
    const loader = document.getElementById('loader-classify-raw');
    const placeholder = document.getElementById('placeholder-classify-raw');
    const content = document.getElementById('content-classify-raw');
    const box = content.querySelector('.raw-text-box');

    // UI state loading
    placeholder.classList.add('hidden');
    content.classList.add('hidden');
    loader.classList.remove('hidden');
    card.classList.add('glassmorphic');

    try {
        const response = await fetch(`/api/classify?text=${encodeURIComponent(text)}`);
        if (!response.ok) throw new Error(`HTTP error ${response.status}`);
        
        const data = await response.text();
        box.textContent = data;

        loader.classList.add('hidden');
        content.classList.remove('hidden');
    } catch (error) {
        console.error(error);
        loader.classList.add('hidden');
        placeholder.classList.remove('hidden');
        showToast(`Raw 분류 실패: ${error.message}`, 'danger');
    }
}

// 2. JSON String Classification API
async function runClassifyJson(text) {
    const card = document.getElementById('card-classify-json');
    const loader = document.getElementById('loader-classify-json');
    const placeholder = document.getElementById('placeholder-classify-json');
    const content = document.getElementById('content-classify-json');
    const codeBox = document.getElementById('code-classify-json');

    // UI state loading
    placeholder.classList.add('hidden');
    content.classList.add('hidden');
    loader.classList.remove('hidden');
    card.classList.add('glassmorphic');

    try {
        const response = await fetch(`/api/classify/json?text=${encodeURIComponent(text)}`);
        if (!response.ok) throw new Error(`HTTP error ${response.status}`);
        
        const data = await response.text();
        
        // Parse and prettify JSON
        try {
            const formatted = JSON.stringify(JSON.parse(data), null, 2);
            codeBox.textContent = formatted;
        } catch (e) {
            // If it's not valid JSON, show raw text
            codeBox.textContent = data;
        }

        loader.classList.add('hidden');
        content.classList.remove('hidden');
    } catch (error) {
        console.error(error);
        loader.classList.add('hidden');
        placeholder.classList.remove('hidden');
        showToast(`JSON 분류 실패: ${error.message}`, 'danger');
    }
}

// 3. DTO Object Classification API
async function runClassifyObject(text) {
    const card = document.getElementById('card-classify-object');
    const loader = document.getElementById('loader-classify-object');
    const placeholder = document.getElementById('placeholder-classify-object');
    const content = document.getElementById('content-classify-object');
    
    // UI mapping fields
    const valCategory = document.getElementById('obj-val-category');
    const valPriority = document.getElementById('obj-val-priority');
    const valReason = document.getElementById('obj-val-reason');
    const rawCode = document.getElementById('code-classify-object-raw');

    // UI state loading
    placeholder.classList.add('hidden');
    content.classList.add('hidden');
    loader.classList.remove('hidden');
    card.classList.add('glassmorphic');

    try {
        const response = await fetch(`/api/classify/object?text=${encodeURIComponent(text)}`);
        if (!response.ok) throw new Error(`HTTP error ${response.status}`);
        
        const dataObj = await response.json();
        
        // 1. Populate Category with appropriate color badge
        valCategory.textContent = dataObj.category || '기타';
        valCategory.className = 'field-value-badge'; // reset
        switch(dataObj.category) {
            case '배송': valCategory.classList.add('cat-delivery'); break;
            case '환불': valCategory.classList.add('cat-refund'); break;
            case '상품': valCategory.classList.add('cat-product'); break;
            case '계정': valCategory.classList.add('cat-account'); break;
            default: valCategory.classList.add('cat-other'); break;
        }

        // 2. Populate Priority with appropriate color badge
        const priorityStr = (dataObj.priority || 'LOW').toUpperCase();
        valPriority.textContent = priorityStr;
        valPriority.className = 'field-value-priority'; // reset
        if (priorityStr === 'HIGH') {
            valPriority.classList.add('pri-high');
        } else if (priorityStr === 'MEDIUM' || priorityStr === 'MID') {
            valPriority.classList.add('pri-medium');
        } else {
            valPriority.classList.add('pri-low');
        }

        // 3. Populate Reason
        valReason.textContent = dataObj.reason || '이유 분석 없음';

        // 4. Raw JSON inspection block
        rawCode.textContent = JSON.stringify(dataObj, null, 2);

        loader.classList.add('hidden');
        content.classList.remove('hidden');
    } catch (error) {
        console.error(error);
        loader.classList.add('hidden');
        placeholder.classList.remove('hidden');
        showToast(`구조화 DTO 분류 실패: ${error.message}`, 'danger');
    }
}

// Accordion Toggle
function toggleAccordion(id) {
    const content = document.getElementById(id);
    const trigger = content.previousElementSibling;
    
    content.classList.toggle('hidden');
    trigger.classList.toggle('active');
}

// Copy Buttons
function initCopyButtons() {
    const btnCopySummary = document.getElementById('btn-copy-summary');
    const summaryContent = document.getElementById('summary-result-content');

    btnCopySummary.addEventListener('click', () => {
        const text = summaryContent.textContent;
        navigator.clipboard.writeText(text)
            .then(() => showToast('요약본이 클립보드에 복사되었습니다!', 'success'))
            .catch(err => {
                console.error("Copy failed", err);
                showToast('복사에 실패했습니다.', 'danger');
            });
    });
}

// Show Toast Notification
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    const iconWrapper = document.getElementById('toast-icon-wrapper');

    toastMsg.textContent = message;
    
    // Setup Icon based on type
    let iconName = 'info';
    toast.className = 'toast'; // Reset
    
    if (type === 'success') {
        iconName = 'check-circle';
        toast.style.borderLeftColor = 'var(--success)';
    } else if (type === 'warning') {
        iconName = 'alert-triangle';
        toast.style.borderLeftColor = 'var(--warning)';
    } else if (type === 'danger') {
        iconName = 'alert-circle';
        toast.style.borderLeftColor = 'var(--danger)';
    } else {
        toast.style.borderLeftColor = 'var(--primary)';
    }

    // Recreate the <i> element inside the wrapper and trigger Lucide
    if (iconWrapper) {
        iconWrapper.innerHTML = `<i data-lucide="${iconName}"></i>`;
        lucide.createIcons();
    }
    
    toast.classList.remove('hidden');

    // Slide out after 3 seconds
    if (window.toastTimeout) {
        clearTimeout(window.toastTimeout);
    }
    window.toastTimeout = setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}
