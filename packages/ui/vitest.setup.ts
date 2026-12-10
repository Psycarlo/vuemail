// happy-dom rejects `Animation.finished` when an animation is canceled
// without marking the promise as handled, the way browsers do, so the
// animations motion-v cancels end up as unhandled rejections
if (typeof Animation !== 'undefined') {
  const { cancel } = Animation.prototype;
  Animation.prototype.cancel = function (this: Animation) {
    this.finished.catch(() => {});
    cancel.call(this);
  };
}
