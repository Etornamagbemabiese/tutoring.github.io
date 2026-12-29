const versions = document.querySelectorAll('.views button');
versions.forEach(button => button.addEventListener('click', () => {
    for (const option of versions) {
        const selected = option === button;
        option.setAttribute('aria-pressed', String(selected));
        document.getElementById(option.getAttribute('aria-controls')).hidden = !selected;
    }
}));

const request = document.getElementById('request');
const slots = document.getElementById('slots');
const result = document.getElementById('result');
const options = [
    ['I found two morning visits. Which works for you?', ['Tuesday 9 AM', 'Friday 11 AM']],
    ['There’s one Wednesday opening after 3. Does this work?', ['Wednesday 4 PM']],
    ['Saturday is full. Would either of these nearby dates work?', ['Friday 11 AM', 'Monday 10 AM']]
];

function suggestTimes() {
    const [message, times] = options[request.selectedIndex];
    document.getElementById('reply').textContent = message;
    slots.replaceChildren();
    result.textContent = 'Choose a time to preview the confirmation.';
    for (const time of times) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = time;
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => {
            for (const slot of slots.children) {
                slot.setAttribute('aria-pressed', String(slot === button));
            }
            result.textContent = 'Sample confirmation: “Your garden visit is scheduled for ' + time.replace(' ', ' at ') + '. We’ll send a reminder the day before.”';
        });
        slots.append(button);
    }
}
request.addEventListener('change', suggestTimes);
document.getElementById('visit').addEventListener('click', () => {
    document.getElementById('scheduler').scrollIntoView({block:'center'});
    request.focus({preventScroll:true});
});
suggestTimes();
