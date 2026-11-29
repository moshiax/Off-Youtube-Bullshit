(function() {
	const log = (...args) => {
		if (document.documentElement.dataset.loggingEnabled === 'true') {
			console.log(`${document.documentElement.dataset.extensionName}:`, ...args);
		}
	};

	let watch = null;
	let originalHandler = null;
	let patchedHandler = null;

	function restore() {
		if (watch && watch.youthereDataChanged_ === patchedHandler) {
			watch.youthereDataChanged_ = originalHandler;
		}
		watch = originalHandler = patchedHandler = null;
	}

	function patchWatch() {
		const nextWatch = document.querySelector('ytd-watch-flexy, ytd-watch-grid');
		if (!nextWatch || typeof nextWatch.youthereDataChanged_ !== 'function') return;
		if (nextWatch === watch && nextWatch.youthereDataChanged_ === patchedHandler) return;

		restore();
		watch = nextWatch;
		originalHandler = watch.youthereDataChanged_;
		patchedHandler = function(messages) {
			const filteredMessages = messages?.filter(message => !message?.youThereRenderer);
			const removedMessages = messages?.length - (filteredMessages?.length ?? 0);
			if (removedMessages > 0) log('Removed Video paused. Continue watching message(s)', removedMessages);
			return originalHandler.call(this, filteredMessages);
		};

		watch.youThereManager_?.reset?.();
		watch.youthereDataChanged_ = patchedHandler;
		log('Patched youthereDataChanged_');
	}

	patchWatch();
	new MutationObserver(patchWatch).observe(document.documentElement, { childList: true, subtree: true });
	document.addEventListener('yt-navigate-finish', patchWatch);
})();
