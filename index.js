const DOCUMENT_EVENTS = [
    'mousedown',
    'mouseup',
    'keydown',
    'keyup',
    'touchstart',
    'touchend'
];

/** @type {WeakSet<AudioContext>} */
const startedContexts = new WeakSet();

/**
 * @param {AudioContext} context
 */
const startAudioContext = (context) => {
    if (startedContexts.has(context)) {
        return;
    }
    startedContexts.add(context);

    const handleGesture = () => {
        context.resume();
    };

    const addGestureListeners = () => {
        for (const event of DOCUMENT_EVENTS) {
            document.body.addEventListener(event, handleGesture);
        }
    };
    const removeGestureListeners = () => {
        for (const event of DOCUMENT_EVENTS) {
            document.body.removeEventListener(event, handleGesture);
        }
    };

    let previousState = context.state;
    context.addEventListener('statechange', () => {
        if (context.state === 'running') {
            removeGestureListeners();
        } else if (context.state === 'interrupted' && previousState === 'running') {
            // The browser has stopped us. It may not resume for us.
            // We don't listen for suspend. That indicates code intentionally stopping the audio.
            // We'll trust that code to resume it eventually.
            addGestureListeners();
        }
        previousState = context.state;
    });

    if (context.state !== 'running') {
        addGestureListeners();
    }
};

module.exports = startAudioContext;
