var kD = Object.defineProperty,
  OD = Object.defineProperties;
var FD = Object.getOwnPropertyDescriptors;
var xh = Object.getOwnPropertySymbols;
var PD = Object.prototype.hasOwnProperty,
  LD = Object.prototype.propertyIsEnumerable;
var Rh = (t, e, n) =>
    e in t ? kD(t, e, { enumerable: !0, configurable: !0, writable: !0, value: n }) : (t[e] = n),
  m = (t, e) => {
    for (var n in (e ||= {})) PD.call(e, n) && Rh(t, n, e[n]);
    if (xh) for (var n of xh(e)) LD.call(e, n) && Rh(t, n, e[n]);
    return t;
  },
  O = (t, e) => OD(t, FD(e));
var Or = ((t) =>
  typeof require < 'u'
    ? require
    : typeof Proxy < 'u'
      ? new Proxy(t, { get: (e, n) => (typeof require < 'u' ? require : e)[n] })
      : t)(function (t) {
  if (typeof require < 'u') return require.apply(this, arguments);
  throw Error('Dynamic require of "' + t + '" is not supported');
});
var Ne = null,
  gs = !1,
  Nl = 1,
  jD = null,
  De = Symbol('SIGNAL');
function T(t) {
  let e = Ne;
  return ((Ne = t), e);
}
function ms() {
  return Ne;
}
var Un = {
  version: 0,
  lastCleanEpoch: 0,
  dirty: !1,
  producers: void 0,
  producersTail: void 0,
  consumers: void 0,
  consumersTail: void 0,
  recomputing: !1,
  consumerAllowSignalWrites: !1,
  consumerIsAlwaysLive: !1,
  kind: 'unknown',
  producerMustRecompute: () => !1,
  producerRecomputeValue: () => {},
  consumerMarkedDirty: () => {},
  consumerOnSignalRead: () => {},
};
function Bn(t) {
  if (gs) throw new Error('');
  if (Ne === null) return;
  Ne.consumerOnSignalRead(t);
  let e = Ne.producersTail;
  if (e !== void 0 && e.producer === t) return;
  let n,
    r = Ne.recomputing;
  if (r && ((n = e !== void 0 ? e.nextProducer : Ne.producers), n !== void 0 && n.producer === t)) {
    ((Ne.producersTail = n), (n.lastReadVersion = t.version));
    return;
  }
  let o = t.consumersTail;
  if (o !== void 0 && o.consumer === Ne && (!r || UD(o, Ne))) return;
  let i = Lr(Ne),
    s = {
      producer: t,
      consumer: Ne,
      nextProducer: n,
      prevConsumer: o,
      lastReadVersion: t.version,
      nextConsumer: void 0,
    };
  ((Ne.producersTail = s), e !== void 0 ? (e.nextProducer = s) : (Ne.producers = s), i && Ph(t, s));
}
function kh() {
  Nl++;
}
function Hn(t) {
  if (!(Lr(t) && !t.dirty) && !(!t.dirty && t.lastCleanEpoch === Nl)) {
    if (!t.producerMustRecompute(t) && !vs(t)) {
      Fr(t);
      return;
    }
    (t.producerRecomputeValue(t), Fr(t));
  }
}
function xl(t) {
  if (t.consumers === void 0) return;
  let e = gs;
  gs = !0;
  try {
    for (let n = t.consumers; n !== void 0; n = n.nextConsumer) {
      let r = n.consumer;
      r.dirty || VD(r);
    }
  } finally {
    gs = e;
  }
}
function Rl() {
  return Ne?.consumerAllowSignalWrites !== !1;
}
function VD(t) {
  ((t.dirty = !0), xl(t), t.consumerMarkedDirty?.(t));
}
function Fr(t) {
  ((t.dirty = !1), (t.lastCleanEpoch = Nl));
}
function $n(t) {
  return (t && Oh(t), T(t));
}
function Oh(t) {
  ((t.producersTail = void 0), (t.recomputing = !0));
}
function Pr(t, e) {
  (T(e), t && Fh(t));
}
function Fh(t) {
  t.recomputing = !1;
  let e = t.producersTail,
    n = e !== void 0 ? e.nextProducer : t.producers;
  if (n !== void 0) {
    if (Lr(t))
      do n = kl(n);
      while (n !== void 0);
    e !== void 0 ? (e.nextProducer = void 0) : (t.producers = void 0);
  }
}
function vs(t) {
  for (let e = t.producers; e !== void 0; e = e.nextProducer) {
    let n = e.producer,
      r = e.lastReadVersion;
    if (r !== n.version || (Hn(n), r !== n.version)) return !0;
  }
  return !1;
}
function Lo(t) {
  if (Lr(t)) {
    let e = t.producers;
    for (; e !== void 0;) e = kl(e);
  }
  ((t.producers = void 0),
    (t.producersTail = void 0),
    (t.consumers = void 0),
    (t.consumersTail = void 0));
}
function Ph(t, e) {
  let n = t.consumersTail,
    r = Lr(t);
  if (
    (n !== void 0
      ? ((e.nextConsumer = n.nextConsumer), (n.nextConsumer = e))
      : ((e.nextConsumer = void 0), (t.consumers = e)),
    (e.prevConsumer = n),
    (t.consumersTail = e),
    !r)
  )
    for (let o = t.producers; o !== void 0; o = o.nextProducer) Ph(o.producer, o);
}
function kl(t) {
  let e = t.producer,
    n = t.nextProducer,
    r = t.nextConsumer,
    o = t.prevConsumer;
  if (
    ((t.nextConsumer = void 0),
    (t.prevConsumer = void 0),
    r !== void 0 ? (r.prevConsumer = o) : (e.consumersTail = o),
    o !== void 0)
  )
    o.nextConsumer = r;
  else if (((e.consumers = r), !Lr(e))) {
    let i = e.producers;
    for (; i !== void 0;) i = kl(i);
  }
  return n;
}
function Lr(t) {
  return t.consumerIsAlwaysLive || t.consumers !== void 0;
}
function jo(t) {
  jD?.(t);
}
function UD(t, e) {
  let n = e.producersTail;
  if (n !== void 0) {
    let r = e.producers;
    do {
      if (r === t) return !0;
      if (r === n) break;
      r = r.nextProducer;
    } while (r !== void 0);
  }
  return !1;
}
function Vo(t, e) {
  return Object.is(t, e);
}
function ys(t, e) {
  let n = Object.create(BD);
  ((n.computation = t), e !== void 0 && (n.equal = e));
  let r = () => {
    if ((Hn(n), Bn(n), n.value === Tt)) throw n.error;
    return n.value;
  };
  return ((r[De] = n), jo(n), r);
}
var jn = Symbol('UNSET'),
  Vn = Symbol('COMPUTING'),
  Tt = Symbol('ERRORED'),
  BD = O(m({}, Un), {
    value: jn,
    dirty: !0,
    error: null,
    equal: Vo,
    kind: 'computed',
    producerMustRecompute(t) {
      return t.value === jn || t.value === Vn;
    },
    producerRecomputeValue(t) {
      if (t.value === Vn) throw new Error('');
      let e = t.value;
      t.value = Vn;
      let n = $n(t),
        r,
        o = !1;
      try {
        ((r = t.computation()), T(null), (o = e !== jn && e !== Tt && r !== Tt && t.equal(e, r)));
      } catch (i) {
        ((r = Tt), (t.error = i));
      } finally {
        Pr(t, n);
      }
      if (o) {
        t.value = e;
        return;
      }
      ((t.value = r), t.version++);
    },
  });
function HD() {
  throw new Error();
}
var Lh = HD;
function jh(t) {
  Lh(t);
}
function Ol(t) {
  Lh = t;
}
var $D = null;
function Fl(t, e) {
  let n = Object.create(_s);
  ((n.value = t), e !== void 0 && (n.equal = e));
  let r = () => Vh(n);
  return ((r[De] = n), jo(n), [r, (s) => zn(n, s), (s) => Ds(n, s)]);
}
function Vh(t) {
  return (Bn(t), t.value);
}
function zn(t, e) {
  (Rl() || jh(t), t.equal(t.value, e) || ((t.value = e), zD(t)));
}
function Ds(t, e) {
  (Rl() || jh(t), zn(t, e(t.value)));
}
var _s = O(m({}, Un), { equal: Vo, value: void 0, kind: 'signal' });
function zD(t) {
  (t.version++, kh(), xl(t), $D?.(t));
}
function F(t) {
  return typeof t == 'function';
}
function jr(t) {
  let n = t((r) => {
    (Error.call(r), (r.stack = new Error().stack));
  });
  return ((n.prototype = Object.create(Error.prototype)), (n.prototype.constructor = n), n);
}
var Es = jr(
  (t) =>
    function (n) {
      (t(this),
        (this.message = n
          ? `${n.length} errors occurred during unsubscription:
${n.map((r, o) => `${o + 1}) ${r.toString()}`).join(`
  `)}`
          : ''),
        (this.name = 'UnsubscriptionError'),
        (this.errors = n));
    },
);
function Uo(t, e) {
  if (t) {
    let n = t.indexOf(e);
    0 <= n && t.splice(n, 1);
  }
}
var Ie = class t {
  constructor(e) {
    ((this.initialTeardown = e),
      (this.closed = !1),
      (this._parentage = null),
      (this._finalizers = null));
  }
  unsubscribe() {
    let e;
    if (!this.closed) {
      this.closed = !0;
      let { _parentage: n } = this;
      if (n)
        if (((this._parentage = null), Array.isArray(n))) for (let i of n) i.remove(this);
        else n.remove(this);
      let { initialTeardown: r } = this;
      if (F(r))
        try {
          r();
        } catch (i) {
          e = i instanceof Es ? i.errors : [i];
        }
      let { _finalizers: o } = this;
      if (o) {
        this._finalizers = null;
        for (let i of o)
          try {
            Uh(i);
          } catch (s) {
            ((e = e ?? []), s instanceof Es ? (e = [...e, ...s.errors]) : e.push(s));
          }
      }
      if (e) throw new Es(e);
    }
  }
  add(e) {
    var n;
    if (e && e !== this)
      if (this.closed) Uh(e);
      else {
        if (e instanceof t) {
          if (e.closed || e._hasParent(this)) return;
          e._addParent(this);
        }
        (this._finalizers = (n = this._finalizers) !== null && n !== void 0 ? n : []).push(e);
      }
  }
  _hasParent(e) {
    let { _parentage: n } = this;
    return n === e || (Array.isArray(n) && n.includes(e));
  }
  _addParent(e) {
    let { _parentage: n } = this;
    this._parentage = Array.isArray(n) ? (n.push(e), n) : n ? [n, e] : e;
  }
  _removeParent(e) {
    let { _parentage: n } = this;
    n === e ? (this._parentage = null) : Array.isArray(n) && Uo(n, e);
  }
  remove(e) {
    let { _finalizers: n } = this;
    (n && Uo(n, e), e instanceof t && e._removeParent(this));
  }
};
Ie.EMPTY = (() => {
  let t = new Ie();
  return ((t.closed = !0), t);
})();
var Pl = Ie.EMPTY;
function Cs(t) {
  return t instanceof Ie || (t && 'closed' in t && F(t.remove) && F(t.add) && F(t.unsubscribe));
}
function Uh(t) {
  F(t) ? t() : t.unsubscribe();
}
var ht = {
  onUnhandledError: null,
  onStoppedNotification: null,
  Promise: void 0,
  useDeprecatedSynchronousErrorHandling: !1,
  useDeprecatedNextContext: !1,
};
var Vr = {
  setTimeout(t, e, ...n) {
    let { delegate: r } = Vr;
    return r?.setTimeout ? r.setTimeout(t, e, ...n) : setTimeout(t, e, ...n);
  },
  clearTimeout(t) {
    let { delegate: e } = Vr;
    return (e?.clearTimeout || clearTimeout)(t);
  },
  delegate: void 0,
};
function bs(t) {
  Vr.setTimeout(() => {
    let { onUnhandledError: e } = ht;
    if (e) e(t);
    else throw t;
  });
}
function Bo() {}
var Bh = Ll('C', void 0, void 0);
function Hh(t) {
  return Ll('E', void 0, t);
}
function $h(t) {
  return Ll('N', t, void 0);
}
function Ll(t, e, n) {
  return { kind: t, value: e, error: n };
}
var Gn = null;
function Ur(t) {
  if (ht.useDeprecatedSynchronousErrorHandling) {
    let e = !Gn;
    if ((e && (Gn = { errorThrown: !1, error: null }), t(), e)) {
      let { errorThrown: n, error: r } = Gn;
      if (((Gn = null), n)) throw r;
    }
  } else t();
}
function zh(t) {
  ht.useDeprecatedSynchronousErrorHandling && Gn && ((Gn.errorThrown = !0), (Gn.error = t));
}
var Wn = class extends Ie {
    constructor(e) {
      (super(),
        (this.isStopped = !1),
        e ? ((this.destination = e), Cs(e) && e.add(this)) : (this.destination = qD));
    }
    static create(e, n, r) {
      return new Br(e, n, r);
    }
    next(e) {
      this.isStopped ? Vl($h(e), this) : this._next(e);
    }
    error(e) {
      this.isStopped ? Vl(Hh(e), this) : ((this.isStopped = !0), this._error(e));
    }
    complete() {
      this.isStopped ? Vl(Bh, this) : ((this.isStopped = !0), this._complete());
    }
    unsubscribe() {
      this.closed || ((this.isStopped = !0), super.unsubscribe(), (this.destination = null));
    }
    _next(e) {
      this.destination.next(e);
    }
    _error(e) {
      try {
        this.destination.error(e);
      } finally {
        this.unsubscribe();
      }
    }
    _complete() {
      try {
        this.destination.complete();
      } finally {
        this.unsubscribe();
      }
    }
  },
  GD = Function.prototype.bind;
function jl(t, e) {
  return GD.call(t, e);
}
var Ul = class {
    constructor(e) {
      this.partialObserver = e;
    }
    next(e) {
      let { partialObserver: n } = this;
      if (n.next)
        try {
          n.next(e);
        } catch (r) {
          ws(r);
        }
    }
    error(e) {
      let { partialObserver: n } = this;
      if (n.error)
        try {
          n.error(e);
        } catch (r) {
          ws(r);
        }
      else ws(e);
    }
    complete() {
      let { partialObserver: e } = this;
      if (e.complete)
        try {
          e.complete();
        } catch (n) {
          ws(n);
        }
    }
  },
  Br = class extends Wn {
    constructor(e, n, r) {
      super();
      let o;
      if (F(e) || !e) o = { next: e ?? void 0, error: n ?? void 0, complete: r ?? void 0 };
      else {
        let i;
        this && ht.useDeprecatedNextContext
          ? ((i = Object.create(e)),
            (i.unsubscribe = () => this.unsubscribe()),
            (o = {
              next: e.next && jl(e.next, i),
              error: e.error && jl(e.error, i),
              complete: e.complete && jl(e.complete, i),
            }))
          : (o = e);
      }
      this.destination = new Ul(o);
    }
  };
function ws(t) {
  ht.useDeprecatedSynchronousErrorHandling ? zh(t) : bs(t);
}
function WD(t) {
  throw t;
}
function Vl(t, e) {
  let { onStoppedNotification: n } = ht;
  n && Vr.setTimeout(() => n(t, e));
}
var qD = { closed: !0, next: Bo, error: WD, complete: Bo };
var Hr = (typeof Symbol == 'function' && Symbol.observable) || '@@observable';
function pt(t) {
  return t;
}
function Bl(...t) {
  return Hl(t);
}
function Hl(t) {
  return t.length === 0
    ? pt
    : t.length === 1
      ? t[0]
      : function (n) {
          return t.reduce((r, o) => o(r), n);
        };
}
var B = (() => {
  class t {
    constructor(n) {
      n && (this._subscribe = n);
    }
    lift(n) {
      let r = new t();
      return ((r.source = this), (r.operator = n), r);
    }
    subscribe(n, r, o) {
      let i = YD(n) ? n : new Br(n, r, o);
      return (
        Ur(() => {
          let { operator: s, source: a } = this;
          i.add(s ? s.call(i, a) : a ? this._subscribe(i) : this._trySubscribe(i));
        }),
        i
      );
    }
    _trySubscribe(n) {
      try {
        return this._subscribe(n);
      } catch (r) {
        n.error(r);
      }
    }
    forEach(n, r) {
      return (
        (r = Gh(r)),
        new r((o, i) => {
          let s = new Br({
            next: (a) => {
              try {
                n(a);
              } catch (c) {
                (i(c), s.unsubscribe());
              }
            },
            error: i,
            complete: o,
          });
          this.subscribe(s);
        })
      );
    }
    _subscribe(n) {
      var r;
      return (r = this.source) === null || r === void 0 ? void 0 : r.subscribe(n);
    }
    [Hr]() {
      return this;
    }
    pipe(...n) {
      return Hl(n)(this);
    }
    toPromise(n) {
      return (
        (n = Gh(n)),
        new n((r, o) => {
          let i;
          this.subscribe(
            (s) => (i = s),
            (s) => o(s),
            () => r(i),
          );
        })
      );
    }
  }
  return ((t.create = (e) => new t(e)), t);
})();
function Gh(t) {
  var e;
  return (e = t ?? ht.Promise) !== null && e !== void 0 ? e : Promise;
}
function ZD(t) {
  return t && F(t.next) && F(t.error) && F(t.complete);
}
function YD(t) {
  return (t && t instanceof Wn) || (ZD(t) && Cs(t));
}
function QD(t) {
  return F(t?.lift);
}
function z(t) {
  return (e) => {
    if (QD(e))
      return e.lift(function (n) {
        try {
          return t(n, this);
        } catch (r) {
          this.error(r);
        }
      });
    throw new TypeError('Unable to lift unknown Observable type');
  };
}
function G(t, e, n, r, o) {
  return new $l(t, e, n, r, o);
}
var $l = class extends Wn {
  constructor(e, n, r, o, i, s) {
    (super(e),
      (this.onFinalize = i),
      (this.shouldUnsubscribe = s),
      (this._next = n
        ? function (a) {
            try {
              n(a);
            } catch (c) {
              e.error(c);
            }
          }
        : super._next),
      (this._error = o
        ? function (a) {
            try {
              o(a);
            } catch (c) {
              e.error(c);
            } finally {
              this.unsubscribe();
            }
          }
        : super._error),
      (this._complete = r
        ? function () {
            try {
              r();
            } catch (a) {
              e.error(a);
            } finally {
              this.unsubscribe();
            }
          }
        : super._complete));
  }
  unsubscribe() {
    var e;
    if (!this.shouldUnsubscribe || this.shouldUnsubscribe()) {
      let { closed: n } = this;
      (super.unsubscribe(), !n && ((e = this.onFinalize) === null || e === void 0 || e.call(this)));
    }
  }
};
var Wh = jr(
  (t) =>
    function () {
      (t(this), (this.name = 'ObjectUnsubscribedError'), (this.message = 'object unsubscribed'));
    },
);
var ne = (() => {
    class t extends B {
      constructor() {
        (super(),
          (this.closed = !1),
          (this.currentObservers = null),
          (this.observers = []),
          (this.isStopped = !1),
          (this.hasError = !1),
          (this.thrownError = null));
      }
      lift(n) {
        let r = new Is(this, this);
        return ((r.operator = n), r);
      }
      _throwIfClosed() {
        if (this.closed) throw new Wh();
      }
      next(n) {
        Ur(() => {
          if ((this._throwIfClosed(), !this.isStopped)) {
            this.currentObservers || (this.currentObservers = Array.from(this.observers));
            for (let r of this.currentObservers) r.next(n);
          }
        });
      }
      error(n) {
        Ur(() => {
          if ((this._throwIfClosed(), !this.isStopped)) {
            ((this.hasError = this.isStopped = !0), (this.thrownError = n));
            let { observers: r } = this;
            for (; r.length;) r.shift().error(n);
          }
        });
      }
      complete() {
        Ur(() => {
          if ((this._throwIfClosed(), !this.isStopped)) {
            this.isStopped = !0;
            let { observers: n } = this;
            for (; n.length;) n.shift().complete();
          }
        });
      }
      unsubscribe() {
        ((this.isStopped = this.closed = !0), (this.observers = this.currentObservers = null));
      }
      get observed() {
        var n;
        return ((n = this.observers) === null || n === void 0 ? void 0 : n.length) > 0;
      }
      _trySubscribe(n) {
        return (this._throwIfClosed(), super._trySubscribe(n));
      }
      _subscribe(n) {
        return (this._throwIfClosed(), this._checkFinalizedStatuses(n), this._innerSubscribe(n));
      }
      _innerSubscribe(n) {
        let { hasError: r, isStopped: o, observers: i } = this;
        return r || o
          ? Pl
          : ((this.currentObservers = null),
            i.push(n),
            new Ie(() => {
              ((this.currentObservers = null), Uo(i, n));
            }));
      }
      _checkFinalizedStatuses(n) {
        let { hasError: r, thrownError: o, isStopped: i } = this;
        r ? n.error(o) : i && n.complete();
      }
      asObservable() {
        let n = new B();
        return ((n.source = this), n);
      }
    }
    return ((t.create = (e, n) => new Is(e, n)), t);
  })(),
  Is = class extends ne {
    constructor(e, n) {
      (super(), (this.destination = e), (this.source = n));
    }
    next(e) {
      var n, r;
      (r = (n = this.destination) === null || n === void 0 ? void 0 : n.next) === null ||
        r === void 0 ||
        r.call(n, e);
    }
    error(e) {
      var n, r;
      (r = (n = this.destination) === null || n === void 0 ? void 0 : n.error) === null ||
        r === void 0 ||
        r.call(n, e);
    }
    complete() {
      var e, n;
      (n = (e = this.destination) === null || e === void 0 ? void 0 : e.complete) === null ||
        n === void 0 ||
        n.call(e);
    }
    _subscribe(e) {
      var n, r;
      return (r = (n = this.source) === null || n === void 0 ? void 0 : n.subscribe(e)) !== null &&
        r !== void 0
        ? r
        : Pl;
    }
  };
var Se = class extends ne {
  constructor(e) {
    (super(), (this._value = e));
  }
  get value() {
    return this.getValue();
  }
  _subscribe(e) {
    let n = super._subscribe(e);
    return (!n.closed && e.next(this._value), n);
  }
  getValue() {
    let { hasError: e, thrownError: n, _value: r } = this;
    if (e) throw n;
    return (this._throwIfClosed(), r);
  }
  next(e) {
    super.next((this._value = e));
  }
};
var Te = new B((t) => t.complete());
function qh(t) {
  return t && F(t.schedule);
}
function Zh(t) {
  return t[t.length - 1];
}
function Ss(t) {
  return F(Zh(t)) ? t.pop() : void 0;
}
function un(t) {
  return qh(Zh(t)) ? t.pop() : void 0;
}
function Qh(t, e, n, r) {
  function o(i) {
    return i instanceof n
      ? i
      : new n(function (s) {
          s(i);
        });
  }
  return new (n || (n = Promise))(function (i, s) {
    function a(u) {
      try {
        l(r.next(u));
      } catch (d) {
        s(d);
      }
    }
    function c(u) {
      try {
        l(r.throw(u));
      } catch (d) {
        s(d);
      }
    }
    function l(u) {
      u.done ? i(u.value) : o(u.value).then(a, c);
    }
    l((r = r.apply(t, e || [])).next());
  });
}
function Yh(t) {
  var e = typeof Symbol == 'function' && Symbol.iterator,
    n = e && t[e],
    r = 0;
  if (n) return n.call(t);
  if (t && typeof t.length == 'number')
    return {
      next: function () {
        return (t && r >= t.length && (t = void 0), { value: t && t[r++], done: !t });
      },
    };
  throw new TypeError(e ? 'Object is not iterable.' : 'Symbol.iterator is not defined.');
}
function qn(t) {
  return this instanceof qn ? ((this.v = t), this) : new qn(t);
}
function Kh(t, e, n) {
  if (!Symbol.asyncIterator) throw new TypeError('Symbol.asyncIterator is not defined.');
  var r = n.apply(t, e || []),
    o,
    i = [];
  return (
    (o = Object.create((typeof AsyncIterator == 'function' ? AsyncIterator : Object).prototype)),
    a('next'),
    a('throw'),
    a('return', s),
    (o[Symbol.asyncIterator] = function () {
      return this;
    }),
    o
  );
  function s(h) {
    return function (v) {
      return Promise.resolve(v).then(h, d);
    };
  }
  function a(h, v) {
    r[h] &&
      ((o[h] = function (w) {
        return new Promise(function (C, I) {
          i.push([h, w, C, I]) > 1 || c(h, w);
        });
      }),
      v && (o[h] = v(o[h])));
  }
  function c(h, v) {
    try {
      l(r[h](v));
    } catch (w) {
      f(i[0][3], w);
    }
  }
  function l(h) {
    h.value instanceof qn ? Promise.resolve(h.value.v).then(u, d) : f(i[0][2], h);
  }
  function u(h) {
    c('next', h);
  }
  function d(h) {
    c('throw', h);
  }
  function f(h, v) {
    (h(v), i.shift(), i.length && c(i[0][0], i[0][1]));
  }
}
function Jh(t) {
  if (!Symbol.asyncIterator) throw new TypeError('Symbol.asyncIterator is not defined.');
  var e = t[Symbol.asyncIterator],
    n;
  return e
    ? e.call(t)
    : ((t = typeof Yh == 'function' ? Yh(t) : t[Symbol.iterator]()),
      (n = {}),
      r('next'),
      r('throw'),
      r('return'),
      (n[Symbol.asyncIterator] = function () {
        return this;
      }),
      n);
  function r(i) {
    n[i] =
      t[i] &&
      function (s) {
        return new Promise(function (a, c) {
          ((s = t[i](s)), o(a, c, s.done, s.value));
        });
      };
  }
  function o(i, s, a, c) {
    Promise.resolve(c).then(function (l) {
      i({ value: l, done: a });
    }, s);
  }
}
var Ts = (t) => t && typeof t.length == 'number' && typeof t != 'function';
function Ms(t) {
  return F(t?.then);
}
function As(t) {
  return F(t[Hr]);
}
function Ns(t) {
  return Symbol.asyncIterator && F(t?.[Symbol.asyncIterator]);
}
function xs(t) {
  return new TypeError(
    `You provided ${t !== null && typeof t == 'object' ? 'an invalid object' : `'${t}'`} where a stream was expected. You can provide an Observable, Promise, ReadableStream, Array, AsyncIterable, or Iterable.`,
  );
}
function KD() {
  return typeof Symbol != 'function' || !Symbol.iterator ? '@@iterator' : Symbol.iterator;
}
var Rs = KD();
function ks(t) {
  return F(t?.[Rs]);
}
function Os(t) {
  return Kh(this, arguments, function* () {
    let n = t.getReader();
    try {
      for (;;) {
        let { value: r, done: o } = yield qn(n.read());
        if (o) return yield qn(void 0);
        yield yield qn(r);
      }
    } finally {
      n.releaseLock();
    }
  });
}
function Fs(t) {
  return F(t?.getReader);
}
function he(t) {
  if (t instanceof B) return t;
  if (t != null) {
    if (As(t)) return JD(t);
    if (Ts(t)) return XD(t);
    if (Ms(t)) return e_(t);
    if (Ns(t)) return Xh(t);
    if (ks(t)) return t_(t);
    if (Fs(t)) return n_(t);
  }
  throw xs(t);
}
function JD(t) {
  return new B((e) => {
    let n = t[Hr]();
    if (F(n.subscribe)) return n.subscribe(e);
    throw new TypeError('Provided object does not correctly implement Symbol.observable');
  });
}
function XD(t) {
  return new B((e) => {
    for (let n = 0; n < t.length && !e.closed; n++) e.next(t[n]);
    e.complete();
  });
}
function e_(t) {
  return new B((e) => {
    t.then(
      (n) => {
        e.closed || (e.next(n), e.complete());
      },
      (n) => e.error(n),
    ).then(null, bs);
  });
}
function t_(t) {
  return new B((e) => {
    for (let n of t) if ((e.next(n), e.closed)) return;
    e.complete();
  });
}
function Xh(t) {
  return new B((e) => {
    r_(t, e).catch((n) => e.error(n));
  });
}
function n_(t) {
  return Xh(Os(t));
}
function r_(t, e) {
  var n, r, o, i;
  return Qh(this, void 0, void 0, function* () {
    try {
      for (n = Jh(t); (r = yield n.next()), !r.done;) {
        let s = r.value;
        if ((e.next(s), e.closed)) return;
      }
    } catch (s) {
      o = { error: s };
    } finally {
      try {
        r && !r.done && (i = n.return) && (yield i.call(n));
      } finally {
        if (o) throw o.error;
      }
    }
    e.complete();
  });
}
function Ue(t, e, n, r = 0, o = !1) {
  let i = e.schedule(function () {
    (n(), o ? t.add(this.schedule(null, r)) : this.unsubscribe());
  }, r);
  if ((t.add(i), !o)) return i;
}
function Ps(t, e = 0) {
  return z((n, r) => {
    n.subscribe(
      G(
        r,
        (o) => Ue(r, t, () => r.next(o), e),
        () => Ue(r, t, () => r.complete(), e),
        (o) => Ue(r, t, () => r.error(o), e),
      ),
    );
  });
}
function Ls(t, e = 0) {
  return z((n, r) => {
    r.add(t.schedule(() => n.subscribe(r), e));
  });
}
function ep(t, e) {
  return he(t).pipe(Ls(e), Ps(e));
}
function tp(t, e) {
  return he(t).pipe(Ls(e), Ps(e));
}
function np(t, e) {
  return new B((n) => {
    let r = 0;
    return e.schedule(function () {
      r === t.length ? n.complete() : (n.next(t[r++]), n.closed || this.schedule());
    });
  });
}
function rp(t, e) {
  return new B((n) => {
    let r;
    return (
      Ue(n, e, () => {
        ((r = t[Rs]()),
          Ue(
            n,
            e,
            () => {
              let o, i;
              try {
                ({ value: o, done: i } = r.next());
              } catch (s) {
                n.error(s);
                return;
              }
              i ? n.complete() : n.next(o);
            },
            0,
            !0,
          ));
      }),
      () => F(r?.return) && r.return()
    );
  });
}
function js(t, e) {
  if (!t) throw new Error('Iterable cannot be null');
  return new B((n) => {
    Ue(n, e, () => {
      let r = t[Symbol.asyncIterator]();
      Ue(
        n,
        e,
        () => {
          r.next().then((o) => {
            o.done ? n.complete() : n.next(o.value);
          });
        },
        0,
        !0,
      );
    });
  });
}
function op(t, e) {
  return js(Os(t), e);
}
function ip(t, e) {
  if (t != null) {
    if (As(t)) return ep(t, e);
    if (Ts(t)) return np(t, e);
    if (Ms(t)) return tp(t, e);
    if (Ns(t)) return js(t, e);
    if (ks(t)) return rp(t, e);
    if (Fs(t)) return op(t, e);
  }
  throw xs(t);
}
function ie(t, e) {
  return e ? ip(t, e) : he(t);
}
function V(...t) {
  let e = un(t);
  return ie(t, e);
}
function zl(t, e) {
  let n = F(t) ? t : () => t,
    r = (o) => o.error(n());
  return new B(e ? (o) => e.schedule(r, 0, o) : r);
}
function Vs(t) {
  return !!t && (t instanceof B || (F(t.lift) && F(t.subscribe)));
}
var Zn = jr(
  (t) =>
    function () {
      (t(this), (this.name = 'EmptyError'), (this.message = 'no elements in sequence'));
    },
);
function q(t, e) {
  return z((n, r) => {
    let o = 0;
    n.subscribe(
      G(r, (i) => {
        r.next(t.call(e, i, o++));
      }),
    );
  });
}
var { isArray: o_ } = Array;
function i_(t, e) {
  return o_(e) ? t(...e) : t(e);
}
function Us(t) {
  return q((e) => i_(t, e));
}
var { isArray: s_ } = Array,
  { getPrototypeOf: a_, prototype: c_, keys: l_ } = Object;
function Bs(t) {
  if (t.length === 1) {
    let e = t[0];
    if (s_(e)) return { args: e, keys: null };
    if (u_(e)) {
      let n = l_(e);
      return { args: n.map((r) => e[r]), keys: n };
    }
  }
  return { args: t, keys: null };
}
function u_(t) {
  return t && typeof t == 'object' && a_(t) === c_;
}
function Hs(t, e) {
  return t.reduce((n, r, o) => ((n[r] = e[o]), n), {});
}
function Gl(...t) {
  let e = un(t),
    n = Ss(t),
    { args: r, keys: o } = Bs(t);
  if (r.length === 0) return ie([], e);
  let i = new B(d_(r, e, o ? (s) => Hs(o, s) : pt));
  return n ? i.pipe(Us(n)) : i;
}
function d_(t, e, n = pt) {
  return (r) => {
    sp(
      e,
      () => {
        let { length: o } = t,
          i = new Array(o),
          s = o,
          a = o;
        for (let c = 0; c < o; c++)
          sp(
            e,
            () => {
              let l = ie(t[c], e),
                u = !1;
              l.subscribe(
                G(
                  r,
                  (d) => {
                    ((i[c] = d), u || ((u = !0), a--), a || r.next(n(i.slice())));
                  },
                  () => {
                    --s || r.complete();
                  },
                ),
              );
            },
            r,
          );
      },
      r,
    );
  };
}
function sp(t, e, n) {
  t ? Ue(n, t, e) : e();
}
function ap(t, e, n, r, o, i, s, a) {
  let c = [],
    l = 0,
    u = 0,
    d = !1,
    f = () => {
      d && !c.length && !l && e.complete();
    },
    h = (w) => (l < r ? v(w) : c.push(w)),
    v = (w) => {
      (i && e.next(w), l++);
      let C = !1;
      he(n(w, u++)).subscribe(
        G(
          e,
          (I) => {
            (o?.(I), i ? h(I) : e.next(I));
          },
          () => {
            C = !0;
          },
          void 0,
          () => {
            if (C)
              try {
                for (l--; c.length && l < r;) {
                  let I = c.shift();
                  s ? Ue(e, s, () => v(I)) : v(I);
                }
                f();
              } catch (I) {
                e.error(I);
              }
          },
        ),
      );
    };
  return (
    t.subscribe(
      G(e, h, () => {
        ((d = !0), f());
      }),
    ),
    () => {
      a?.();
    }
  );
}
function Oe(t, e, n = 1 / 0) {
  return F(e)
    ? Oe((r, o) => q((i, s) => e(r, i, o, s))(he(t(r, o))), n)
    : (typeof e == 'number' && (n = e), z((r, o) => ap(r, o, t, n)));
}
function cp(t = 1 / 0) {
  return Oe(pt, t);
}
function lp() {
  return cp(1);
}
function $r(...t) {
  return lp()(ie(t, un(t)));
}
function Ho(t) {
  return new B((e) => {
    he(t()).subscribe(e);
  });
}
function Wl(...t) {
  let e = Ss(t),
    { args: n, keys: r } = Bs(t),
    o = new B((i) => {
      let { length: s } = n;
      if (!s) {
        i.complete();
        return;
      }
      let a = new Array(s),
        c = s,
        l = s;
      for (let u = 0; u < s; u++) {
        let d = !1;
        he(n[u]).subscribe(
          G(
            i,
            (f) => {
              (d || ((d = !0), l--), (a[u] = f));
            },
            () => c--,
            void 0,
            () => {
              (!c || !d) && (l || i.next(r ? Hs(r, a) : a), i.complete());
            },
          ),
        );
      }
    });
  return e ? o.pipe(Us(e)) : o;
}
function gt(t, e) {
  return z((n, r) => {
    let o = 0;
    n.subscribe(G(r, (i) => t.call(e, i, o++) && r.next(i)));
  });
}
function $o(t) {
  return z((e, n) => {
    let r = null,
      o = !1,
      i;
    ((r = e.subscribe(
      G(n, void 0, void 0, (s) => {
        ((i = he(t(s, $o(t)(e)))), r ? (r.unsubscribe(), (r = null), i.subscribe(n)) : (o = !0));
      }),
    )),
      o && (r.unsubscribe(), (r = null), i.subscribe(n)));
  });
}
function zr(t, e) {
  return F(e) ? Oe(t, e, 1) : Oe(t, 1);
}
function up(t) {
  return z((e, n) => {
    let r = !1;
    e.subscribe(
      G(
        n,
        (o) => {
          ((r = !0), n.next(o));
        },
        () => {
          (r || n.next(t), n.complete());
        },
      ),
    );
  });
}
function $t(t) {
  return t <= 0
    ? () => Te
    : z((e, n) => {
        let r = 0;
        e.subscribe(
          G(n, (o) => {
            ++r <= t && (n.next(o), t <= r && n.complete());
          }),
        );
      });
}
function dp(t = f_) {
  return z((e, n) => {
    let r = !1;
    e.subscribe(
      G(
        n,
        (o) => {
          ((r = !0), n.next(o));
        },
        () => (r ? n.complete() : n.error(t())),
      ),
    );
  });
}
function f_() {
  return new Zn();
}
function zo(t) {
  return z((e, n) => {
    try {
      e.subscribe(n);
    } finally {
      n.add(t);
    }
  });
}
function zt(t, e) {
  let n = arguments.length >= 2;
  return (r) => r.pipe(t ? gt((o, i) => t(o, i, r)) : pt, $t(1), n ? up(e) : dp(() => new Zn()));
}
function $s(t) {
  return t <= 0
    ? () => Te
    : z((e, n) => {
        let r = [];
        e.subscribe(
          G(
            n,
            (o) => {
              (r.push(o), t < r.length && r.shift());
            },
            () => {
              for (let o of r) n.next(o);
              n.complete();
            },
            void 0,
            () => {
              r = null;
            },
          ),
        );
      });
}
function ql(...t) {
  let e = un(t);
  return z((n, r) => {
    (e ? $r(t, n, e) : $r(t, n)).subscribe(r);
  });
}
function He(t, e) {
  return z((n, r) => {
    let o = null,
      i = 0,
      s = !1,
      a = () => s && !o && r.complete();
    n.subscribe(
      G(
        r,
        (c) => {
          o?.unsubscribe();
          let l = 0,
            u = i++;
          he(t(c, u)).subscribe(
            (o = G(
              r,
              (d) => r.next(e ? e(c, d, u, l++) : d),
              () => {
                ((o = null), a());
              },
            )),
          );
        },
        () => {
          ((s = !0), a());
        },
      ),
    );
  });
}
function Go(t) {
  return z((e, n) => {
    (he(t).subscribe(G(n, () => n.complete(), Bo)), !n.closed && e.subscribe(n));
  });
}
function ot(t, e, n) {
  let r = F(t) || e || n ? { next: t, error: e, complete: n } : t;
  return r
    ? z((o, i) => {
        var s;
        (s = r.subscribe) === null || s === void 0 || s.call(r);
        let a = !0;
        o.subscribe(
          G(
            i,
            (c) => {
              var l;
              ((l = r.next) === null || l === void 0 || l.call(r, c), i.next(c));
            },
            () => {
              var c;
              ((a = !1), (c = r.complete) === null || c === void 0 || c.call(r), i.complete());
            },
            (c) => {
              var l;
              ((a = !1), (l = r.error) === null || l === void 0 || l.call(r, c), i.error(c));
            },
            () => {
              var c, l;
              (a && ((c = r.unsubscribe) === null || c === void 0 || c.call(r)),
                (l = r.finalize) === null || l === void 0 || l.call(r));
            },
          ),
        );
      })
    : pt;
}
var Zl;
function zs() {
  return Zl;
}
function Mt(t) {
  let e = Zl;
  return ((Zl = t), e);
}
var fp = Symbol('NotFound');
function Gr(t) {
  return t === fp || t?.name === '\u0275NotFound';
}
function Yl(t, e, n) {
  let r = Object.create(h_);
  ((r.source = t), (r.computation = e), n != null && (r.equal = n));
  let i = () => {
    if ((Hn(r), Bn(r), r.value === Tt)) throw r.error;
    return r.value;
  };
  return ((i[De] = r), jo(r), i);
}
function hp(t, e) {
  (Hn(t), zn(t, e), Fr(t));
}
function pp(t, e) {
  if ((Hn(t), t.value === Tt)) throw t.error;
  (Ds(t, e), Fr(t));
}
var h_ = O(m({}, Un), {
  value: jn,
  dirty: !0,
  error: null,
  equal: Vo,
  kind: 'linkedSignal',
  producerMustRecompute(t) {
    return t.value === jn || t.value === Vn;
  },
  producerRecomputeValue(t) {
    if (t.value === Vn) throw new Error('');
    let e = t.value;
    t.value = Vn;
    let n = $n(t),
      r,
      o = !1;
    try {
      let i = t.source(),
        s = e !== jn && e !== Tt,
        a = s ? { source: t.sourceValue, value: e } : void 0;
      ((r = t.computation(i, a)),
        (t.sourceValue = i),
        T(null),
        (o = s && r !== Tt && t.equal(e, r)));
    } catch (i) {
      ((r = Tt), (t.error = i));
    } finally {
      Pr(t, n);
    }
    if (o) {
      t.value = e;
      return;
    }
    ((t.value = r), t.version++);
  },
});
function gp(t) {
  let e = T(null);
  try {
    return t();
  } finally {
    T(e);
  }
}
var Ys = 'https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss',
  D = class extends Error {
    code;
    constructor(e, n) {
      (super(fn(e, n)), (this.code = e));
    }
  };
function m_(t) {
  return `NG0${Math.abs(t)}`;
}
function fn(t, e) {
  return `${m_(t)}${e ? ': ' + e : ''}`;
}
var Ko = globalThis;
function W(t) {
  for (let e in t) if (t[e] === W) return e;
  throw Error('');
}
function _p(t, e) {
  for (let n in e) e.hasOwnProperty(n) && !t.hasOwnProperty(n) && (t[n] = e[n]);
}
function Jo(t) {
  if (typeof t == 'string') return t;
  if (Array.isArray(t)) return `[${t.map(Jo).join(', ')}]`;
  if (t == null) return '' + t;
  let e = t.overriddenName || t.name;
  if (e) return `${e}`;
  let n = t.toString();
  if (n == null) return '' + n;
  let r = n.indexOf(`
`);
  return r >= 0 ? n.slice(0, r) : n;
}
function uu(t, e) {
  return t ? (e ? `${t} ${e}` : t) : e || '';
}
var v_ = W({ __forward_ref__: W });
function tr(t) {
  return ((t.__forward_ref__ = tr), t);
}
function Me(t) {
  return du(t) ? t() : t;
}
function du(t) {
  return typeof t == 'function' && t.hasOwnProperty(v_) && t.__forward_ref__ === tr;
}
function _(t) {
  return { token: t.token, providedIn: t.providedIn || null, factory: t.factory, value: void 0 };
}
function mt(t) {
  return { providers: t.providers || [], imports: t.imports || [] };
}
function Xo(t) {
  return y_(t, Qs);
}
function fu(t) {
  return Xo(t) !== null;
}
function y_(t, e) {
  return (t.hasOwnProperty(e) && t[e]) || null;
}
function D_(t) {
  let e = t?.[Qs] ?? null;
  return e || null;
}
function Kl(t) {
  return t && t.hasOwnProperty(Ws) ? t[Ws] : null;
}
var Qs = W({ ɵprov: W }),
  Ws = W({ ɵinj: W }),
  E = class {
    _desc;
    ngMetadataName = 'InjectionToken';
    ɵprov;
    constructor(e, n) {
      ((this._desc = e),
        (this.ɵprov = void 0),
        typeof n == 'number'
          ? (this.__NG_ELEMENT_ID__ = n)
          : n !== void 0 &&
            (this.ɵprov = _({
              token: this,
              providedIn: n.providedIn || 'root',
              factory: n.factory,
            })));
    }
    get multi() {
      return this;
    }
    toString() {
      return `InjectionToken ${this._desc}`;
    }
  };
function hu(t) {
  return t && !!t.ɵproviders;
}
var ei = W({ ɵcmp: W }),
  ti = W({ ɵdir: W }),
  pu = W({ ɵpipe: W }),
  gu = W({ ɵmod: W }),
  qo = W({ ɵfac: W }),
  nr = W({ __NG_ELEMENT_ID__: W }),
  mp = W({ __NG_ENV_ID__: W });
function mu(t) {
  return (Ks(t, '@NgModule'), t[gu] || null);
}
function hn(t) {
  return (Ks(t, '@Component'), t[ei] || null);
}
function vu(t) {
  return (Ks(t, '@Directive'), t[ti] || null);
}
function Ep(t) {
  return (Ks(t, '@Pipe'), t[pu] || null);
}
function Ks(t, e) {
  if (t == null) throw new D(-919, !1);
}
function Js(t) {
  return typeof t == 'string' ? t : t == null ? '' : String(t);
}
var Cp = W({ ngErrorCode: W }),
  __ = W({ ngErrorMessage: W }),
  E_ = W({ ngTokenPath: W });
function yu(t, e) {
  return bp('', -200, e);
}
function Xs(t, e) {
  throw new D(-201, !1);
}
function bp(t, e, n) {
  let r = new D(e, t);
  return ((r[Cp] = e), (r[__] = t), n && (r[E_] = n), r);
}
function C_(t) {
  return t[Cp];
}
var Jl;
function wp() {
  return Jl;
}
function $e(t) {
  let e = Jl;
  return ((Jl = t), e);
}
function Du(t, e, n) {
  let r = Xo(t);
  if (r && r.providedIn == 'root') return r.value === void 0 ? (r.value = r.factory()) : r.value;
  if (n & 8) return null;
  if (e !== void 0) return e;
  Xs(t, '');
}
var b_ = {},
  Yn = b_,
  w_ = '__NG_DI_FLAG__',
  Xl = class {
    injector;
    constructor(e) {
      this.injector = e;
    }
    retrieve(e, n) {
      let r = Qn(n) || 0;
      try {
        return this.injector.get(e, r & 8 ? null : Yn, r);
      } catch (o) {
        if (Gr(o)) return o;
        throw o;
      }
    }
  };
function I_(t, e = 0) {
  let n = zs();
  if (n === void 0) throw new D(-203, !1);
  if (n === null) return Du(t, void 0, e);
  {
    let r = S_(e),
      o = n.retrieve(t, r);
    if (Gr(o)) {
      if (r.optional) return null;
      throw o;
    }
    return o;
  }
}
function M(t, e = 0) {
  return (wp() || I_)(Me(t), e);
}
function g(t, e) {
  return M(t, Qn(e));
}
function Qn(t) {
  return typeof t > 'u' || typeof t == 'number'
    ? t
    : 0 | (t.optional && 8) | (t.host && 1) | (t.self && 2) | (t.skipSelf && 4);
}
function S_(t) {
  return { optional: !!(t & 8), host: !!(t & 1), self: !!(t & 2), skipSelf: !!(t & 4) };
}
function eu(t) {
  let e = [];
  for (let n = 0; n < t.length; n++) {
    let r = Me(t[n]);
    if (Array.isArray(r)) {
      if (r.length === 0) throw new D(900, !1);
      let o,
        i = 0;
      for (let s = 0; s < r.length; s++) {
        let a = r[s],
          c = T_(a);
        typeof c == 'number' ? (c === -1 ? (o = a.token) : (i |= c)) : (o = a);
      }
      e.push(M(o, i));
    } else e.push(M(r));
  }
  return e;
}
function T_(t) {
  return t[w_];
}
function Kn(t, e) {
  let n = t.hasOwnProperty(qo);
  return n ? t[qo] : null;
}
function Ip(t, e, n) {
  if (t.length !== e.length) return !1;
  for (let r = 0; r < t.length; r++) {
    let o = t[r],
      i = e[r];
    if ((n && ((o = n(o)), (i = n(i))), i !== o)) return !1;
  }
  return !0;
}
function Sp(t) {
  return t.flat(Number.POSITIVE_INFINITY);
}
function ea(t, e) {
  t.forEach((n) => (Array.isArray(n) ? ea(n, e) : e(n)));
}
function _u(t, e, n) {
  e >= t.length ? t.push(n) : t.splice(e, 0, n);
}
function ni(t, e) {
  return e >= t.length - 1 ? t.pop() : t.splice(e, 1)[0];
}
function Tp(t, e, n, r) {
  let o = t.length;
  if (o == e) t.push(n, r);
  else if (o === 1) (t.push(r, t[0]), (t[0] = n));
  else {
    for (o--, t.push(t[o - 1], t[o]); o > e;) {
      let i = o - 2;
      ((t[o] = t[i]), o--);
    }
    ((t[e] = n), (t[e + 1] = r));
  }
}
function Mp(t, e, n) {
  let r = qr(t, e);
  return (r >= 0 ? (t[r | 1] = n) : ((r = ~r), Tp(t, r, e, n)), r);
}
function ta(t, e) {
  let n = qr(t, e);
  if (n >= 0) return t[n | 1];
}
function qr(t, e) {
  return M_(t, e, 1);
}
function M_(t, e, n) {
  let r = 0,
    o = t.length >> n;
  for (; o !== r;) {
    let i = r + ((o - r) >> 1),
      s = t[i << n];
    if (e === s) return i << n;
    s > e ? (o = i) : (r = i + 1);
  }
  return ~(o << n);
}
var pn = {},
  ze = [],
  rr = new E(''),
  Eu = new E('', -1),
  Cu = new E(''),
  Zo = class {
    get(e, n = Yn) {
      if (n === Yn) {
        let o = bp('', -201);
        throw ((o.name = '\u0275NotFound'), o);
      }
      return n;
    }
  };
function gn(t) {
  return { ɵproviders: t };
}
function Ap(t) {
  return gn([{ provide: rr, multi: !0, useValue: t }]);
}
function Np(...t) {
  return { ɵproviders: bu(!0, t), ɵfromNgModule: !0 };
}
function bu(t, ...e) {
  let n = [],
    r = new Set(),
    o,
    i = (s) => {
      n.push(s);
    };
  return (
    ea(e, (s) => {
      let a = s;
      qs(a, i, [], r) && ((o ||= []), o.push(a));
    }),
    o !== void 0 && xp(o, i),
    n
  );
}
function xp(t, e) {
  for (let n = 0; n < t.length; n++) {
    let { ngModule: r, providers: o } = t[n];
    wu(o, (i) => {
      e(i, r);
    });
  }
}
function qs(t, e, n, r) {
  if (((t = Me(t)), !t)) return !1;
  let o = null,
    i = Kl(t),
    s = !i && hn(t);
  if (!i && !s) {
    let c = t.ngModule;
    if (((i = Kl(c)), i)) o = c;
    else return !1;
  } else {
    if (s && !s.standalone) return !1;
    o = t;
  }
  let a = r.has(o);
  if (s) {
    if (a) return !1;
    if ((r.add(o), s.dependencies)) {
      let c = typeof s.dependencies == 'function' ? s.dependencies() : s.dependencies;
      for (let l of c) qs(l, e, n, r);
    }
  } else if (i) {
    if (i.imports != null && !a) {
      r.add(o);
      let l;
      (ea(i.imports, (u) => {
        qs(u, e, n, r) && ((l ||= []), l.push(u));
      }),
        l !== void 0 && xp(l, e));
    }
    if (!a) {
      let l = Kn(o) || (() => new o());
      (e({ provide: o, useFactory: l, deps: ze }, o),
        e({ provide: Cu, useValue: o, multi: !0 }, o),
        e({ provide: rr, useValue: () => M(o), multi: !0 }, o));
    }
    let c = i.providers;
    if (c != null && !a) {
      let l = t;
      wu(c, (u) => {
        e(u, l);
      });
    }
  } else return !1;
  return o !== t && t.providers !== void 0;
}
function wu(t, e) {
  for (let n of t) (hu(n) && (n = n.ɵproviders), Array.isArray(n) ? wu(n, e) : e(n));
}
var A_ = W({ provide: String, useValue: W });
function Rp(t) {
  return t !== null && typeof t == 'object' && A_ in t;
}
function N_(t) {
  return !!(t && t.useExisting);
}
function x_(t) {
  return !!(t && t.useFactory);
}
function Jn(t) {
  return typeof t == 'function';
}
function kp(t) {
  return !!t.useClass;
}
var ri = new E(''),
  Gs = {},
  vp = {},
  Ql;
function oi() {
  return (Ql === void 0 && (Ql = new Zo()), Ql);
}
var re = class {},
  Xn = class extends re {
    parent;
    source;
    scopes;
    records = new Map();
    _ngOnDestroyHooks = new Set();
    _onDestroyHooks = [];
    get destroyed() {
      return this._destroyed;
    }
    _destroyed = !1;
    injectorDefTypes;
    constructor(e, n, r, o) {
      (super(),
        (this.parent = n),
        (this.source = r),
        (this.scopes = o),
        nu(e, (s) => this.processProvider(s)),
        this.records.set(Eu, Wr(void 0, this)),
        o.has('environment') && this.records.set(re, Wr(void 0, this)));
      let i = this.records.get(ri);
      (i != null && typeof i.value == 'string' && this.scopes.add(i.value),
        (this.injectorDefTypes = new Set(this.get(Cu, ze, { self: !0 }))));
    }
    retrieve(e, n) {
      let r = Qn(n) || 0;
      try {
        return this.get(e, Yn, r);
      } catch (o) {
        if (Gr(o)) return o;
        throw o;
      }
    }
    destroy() {
      (Wo(this), (this._destroyed = !0));
      let e = T(null);
      try {
        for (let r of this._ngOnDestroyHooks) r.ngOnDestroy();
        let n = this._onDestroyHooks;
        this._onDestroyHooks = [];
        for (let r of n) r();
      } finally {
        (this.records.clear(), this._ngOnDestroyHooks.clear(), this.injectorDefTypes.clear(), T(e));
      }
    }
    onDestroy(e) {
      return (Wo(this), this._onDestroyHooks.push(e), () => this.removeOnDestroy(e));
    }
    runInContext(e) {
      Wo(this);
      let n = Mt(this),
        r = $e(void 0),
        o;
      try {
        return e();
      } finally {
        (Mt(n), $e(r));
      }
    }
    get(e, n = Yn, r) {
      if ((Wo(this), e.hasOwnProperty(mp))) return e[mp](this);
      let o = Qn(r),
        i,
        s = Mt(this),
        a = $e(void 0);
      try {
        if (!(o & 4)) {
          let l = this.records.get(e);
          if (l === void 0) {
            let u = P_(e) && Xo(e);
            (u && this.injectableDefInScope(u) ? (l = Wr(tu(e), Gs)) : (l = null),
              this.records.set(e, l));
          }
          if (l != null) return this.hydrate(e, l, o);
        }
        let c = o & 2 ? oi() : this.parent;
        return ((n = o & 8 && n === Yn ? null : n), c.get(e, n));
      } catch (c) {
        let l = C_(c);
        throw l === -200 || l === -201 ? new D(l, null) : c;
      } finally {
        ($e(a), Mt(s));
      }
    }
    resolveInjectorInitializers() {
      let e = T(null),
        n = Mt(this),
        r = $e(void 0),
        o;
      try {
        let i = this.get(rr, ze, { self: !0 });
        for (let s of i) s();
      } finally {
        (Mt(n), $e(r), T(e));
      }
    }
    toString() {
      return 'R3Injector[...]';
    }
    processProvider(e) {
      e = Me(e);
      let n = Jn(e) ? e : Me(e && e.provide),
        r = k_(e);
      if (!Jn(e) && e.multi === !0) {
        let o = this.records.get(n);
        (o || ((o = Wr(void 0, Gs, !0)), (o.factory = () => eu(o.multi)), this.records.set(n, o)),
          (n = e),
          o.multi.push(e));
      }
      this.records.set(n, r);
    }
    hydrate(e, n, r) {
      let o = T(null);
      try {
        if (n.value === vp) throw yu('');
        return (
          n.value === Gs && ((n.value = vp), (n.value = n.factory(void 0, r))),
          typeof n.value == 'object' &&
            n.value &&
            F_(n.value) &&
            this._ngOnDestroyHooks.add(n.value),
          n.value
        );
      } finally {
        T(o);
      }
    }
    injectableDefInScope(e) {
      if (!e.providedIn) return !1;
      let n = Me(e.providedIn);
      return typeof n == 'string'
        ? n === 'any' || this.scopes.has(n)
        : this.injectorDefTypes.has(n);
    }
    removeOnDestroy(e) {
      let n = this._onDestroyHooks.indexOf(e);
      n !== -1 && this._onDestroyHooks.splice(n, 1);
    }
  };
function tu(t) {
  let e = Xo(t),
    n = e !== null ? e.factory : Kn(t);
  if (n !== null) return n;
  if (t instanceof E) throw new D(-204, !1);
  if (t instanceof Function) return R_(t);
  throw new D(-204, !1);
}
function R_(t) {
  if (t.length > 0) throw new D(-204, !1);
  let n = D_(t);
  return n !== null ? () => n.factory(t) : () => new t();
}
function k_(t) {
  if (Rp(t)) return Wr(void 0, t.useValue);
  {
    let e = Iu(t);
    return Wr(e, Gs);
  }
}
function Iu(t, e, n) {
  let r;
  if (Jn(t)) {
    let o = Me(t);
    return Kn(o) || tu(o);
  } else if (Rp(t)) r = () => Me(t.useValue);
  else if (x_(t)) r = () => t.useFactory(...eu(t.deps || []));
  else if (N_(t)) r = (o, i) => M(Me(t.useExisting), i !== void 0 && i & 8 ? 8 : void 0);
  else {
    let o = Me(t && (t.useClass || t.provide));
    if (O_(t)) r = () => new o(...eu(t.deps));
    else return Kn(o) || tu(o);
  }
  return r;
}
function Wo(t) {
  if (t.destroyed) throw new D(-205, !1);
}
function Wr(t, e, n = !1) {
  return { factory: t, value: e, multi: n ? [] : void 0 };
}
function O_(t) {
  return !!t.deps;
}
function F_(t) {
  return t !== null && typeof t == 'object' && typeof t.ngOnDestroy == 'function';
}
function P_(t) {
  return typeof t == 'function' || (typeof t == 'object' && t.ngMetadataName === 'InjectionToken');
}
function nu(t, e) {
  for (let n of t) Array.isArray(n) ? nu(n, e) : n && hu(n) ? nu(n.ɵproviders, e) : e(n);
}
function _e(t, e) {
  let n;
  t instanceof Xn ? (Wo(t), (n = t)) : (n = new Xl(t));
  let r,
    o = Mt(n),
    i = $e(void 0);
  try {
    return e();
  } finally {
    (Mt(o), $e(i));
  }
}
function Op() {
  return wp() !== void 0 || zs() != null;
}
var vt = 0,
  A = 1,
  R = 2,
  ve = 3,
  it = 4,
  st = 5,
  Zr = 6,
  Yr = 7,
  de = 8,
  Wt = 9,
  yt = 10,
  ee = 11,
  Qr = 12,
  Su = 13,
  or = 14,
  We = 15,
  mn = 16,
  ir = 17,
  Nt = 18,
  qt = 19,
  Tu = 20,
  Gt = 21,
  na = 22,
  ii = 23,
  qe = 24,
  ra = 25,
  vn = 26,
  Ee = 27,
  Fp = 1,
  Mu = 6,
  yn = 7,
  si = 8,
  sr = 9,
  se = 10;
function Zt(t) {
  return Array.isArray(t) && typeof t[Fp] == 'object';
}
function Dt(t) {
  return Array.isArray(t) && t[Fp] === !0;
}
function Au(t) {
  return (t.flags & 4) !== 0;
}
function Yt(t) {
  return t.componentOffset > -1;
}
function ai(t) {
  return (t.flags & 1) === 1;
}
function xt(t) {
  return !!t.template;
}
function Kr(t) {
  return (t[R] & 512) !== 0;
}
function ar(t) {
  return (t[R] & 256) === 256;
}
var Nu = 'svg',
  Pp = 'math';
function at(t) {
  for (; Array.isArray(t);) t = t[vt];
  return t;
}
function xu(t, e) {
  return at(e[t]);
}
function _t(t, e) {
  return at(e[t.index]);
}
function oa(t, e) {
  return t.data[e];
}
function ct(t, e) {
  let n = e[t];
  return Zt(n) ? n : n[vt];
}
function Lp(t) {
  return (t[R] & 4) === 4;
}
function ia(t) {
  return (t[R] & 128) === 128;
}
function jp(t) {
  return Dt(t[ve]);
}
function lt(t, e) {
  return e == null ? null : t[e];
}
function Ru(t) {
  t[ir] = 0;
}
function ku(t) {
  t[R] & 1024 || ((t[R] |= 1024), ia(t) && li(t));
}
function Vp(t, e) {
  for (; t > 0;) ((e = e[or]), t--);
  return e;
}
function ci(t) {
  return !!(t[R] & 9216 || t[qe]?.dirty);
}
function sa(t) {
  (t[yt].changeDetectionScheduler?.notify(8), t[R] & 64 && (t[R] |= 1024), ci(t) && li(t));
}
function li(t) {
  t[yt].changeDetectionScheduler?.notify(0);
  let e = dn(t);
  for (; e !== null && !(e[R] & 8192 || ((e[R] |= 8192), !ia(e)));) e = dn(e);
}
function Ou(t, e) {
  if (ar(t)) throw new D(911, !1);
  (t[Gt] === null && (t[Gt] = []), t[Gt].push(e));
}
function Up(t, e) {
  if (t[Gt] === null) return;
  let n = t[Gt].indexOf(e);
  n !== -1 && t[Gt].splice(n, 1);
}
function dn(t) {
  let e = t[ve];
  return Dt(e) ? e[ve] : e;
}
function Fu(t) {
  return (t[Yr] ??= []);
}
function Pu(t) {
  return (t.cleanup ??= []);
}
function Bp(t, e, n, r) {
  let o = Fu(e);
  (o.push(n), t.firstCreatePass && Pu(t).push(r, o.length - 1));
}
var P = { lFrame: eg(null), bindingsEnabled: !0, skipHydrationRootTNode: null };
var ru = !1;
function Hp() {
  return P.lFrame.elementDepthCount;
}
function $p() {
  P.lFrame.elementDepthCount++;
}
function Lu() {
  P.lFrame.elementDepthCount--;
}
function ju() {
  return P.bindingsEnabled;
}
function zp() {
  return P.skipHydrationRootTNode !== null;
}
function Vu(t) {
  return P.skipHydrationRootTNode === t;
}
function Uu() {
  P.skipHydrationRootTNode = null;
}
function L() {
  return P.lFrame.lView;
}
function pe() {
  return P.lFrame.tView;
}
function Ze(t) {
  return ((P.lFrame.contextLView = t), t[de]);
}
function Ye(t) {
  return ((P.lFrame.contextLView = null), t);
}
function xe() {
  let t = Bu();
  for (; t !== null && t.type === 64;) t = t.parent;
  return t;
}
function Bu() {
  return P.lFrame.currentTNode;
}
function Gp() {
  let t = P.lFrame,
    e = t.currentTNode;
  return t.isParent ? e : e.parent;
}
function Jr(t, e) {
  let n = P.lFrame;
  ((n.currentTNode = t), (n.isParent = e));
}
function Hu() {
  return P.lFrame.isParent;
}
function Wp() {
  P.lFrame.isParent = !1;
}
function $u() {
  return ru;
}
function zu(t) {
  let e = ru;
  return ((ru = t), e);
}
function Gu() {
  let t = P.lFrame,
    e = t.bindingRootIndex;
  return (e === -1 && (e = t.bindingRootIndex = t.tView.bindingStartIndex), e);
}
function qp(t) {
  return (P.lFrame.bindingIndex = t);
}
function Dn() {
  return P.lFrame.bindingIndex++;
}
function Zp(t) {
  let e = P.lFrame,
    n = e.bindingIndex;
  return ((e.bindingIndex = e.bindingIndex + t), n);
}
function Yp() {
  return P.lFrame.inI18n;
}
function Qp(t, e) {
  let n = P.lFrame;
  ((n.bindingIndex = n.bindingRootIndex = t), aa(e));
}
function Kp() {
  return P.lFrame.currentDirectiveIndex;
}
function aa(t) {
  P.lFrame.currentDirectiveIndex = t;
}
function Jp(t) {
  let e = P.lFrame.currentDirectiveIndex;
  return e === -1 ? null : t[e];
}
function Wu() {
  return P.lFrame.currentQueryIndex;
}
function ca(t) {
  P.lFrame.currentQueryIndex = t;
}
function L_(t) {
  let e = t[A];
  return e.type === 2 ? e.declTNode : e.type === 1 ? t[st] : null;
}
function qu(t, e, n) {
  if (n & 4) {
    let o = e,
      i = t;
    for (; (o = o.parent), o === null && !(n & 1);)
      if (((o = L_(i)), o === null || ((i = i[or]), o.type & 10))) break;
    if (o === null) return !1;
    ((e = o), (t = i));
  }
  let r = (P.lFrame = Xp());
  return ((r.currentTNode = e), (r.lView = t), !0);
}
function la(t) {
  let e = Xp(),
    n = t[A];
  ((P.lFrame = e),
    (e.currentTNode = n.firstChild),
    (e.lView = t),
    (e.tView = n),
    (e.contextLView = t),
    (e.bindingIndex = n.bindingStartIndex),
    (e.inI18n = !1));
}
function Xp() {
  let t = P.lFrame,
    e = t === null ? null : t.child;
  return e === null ? eg(t) : e;
}
function eg(t) {
  let e = {
    currentTNode: null,
    isParent: !0,
    lView: null,
    tView: null,
    selectedIndex: -1,
    contextLView: null,
    elementDepthCount: 0,
    currentNamespace: null,
    currentDirectiveIndex: -1,
    bindingRootIndex: -1,
    bindingIndex: -1,
    currentQueryIndex: 0,
    parent: t,
    child: null,
    inI18n: !1,
  };
  return (t !== null && (t.child = e), e);
}
function tg() {
  let t = P.lFrame;
  return ((P.lFrame = t.parent), (t.currentTNode = null), (t.lView = null), t);
}
var Zu = tg;
function ua() {
  let t = tg();
  ((t.isParent = !0),
    (t.tView = null),
    (t.selectedIndex = -1),
    (t.contextLView = null),
    (t.elementDepthCount = 0),
    (t.currentDirectiveIndex = -1),
    (t.currentNamespace = null),
    (t.bindingRootIndex = -1),
    (t.bindingIndex = -1),
    (t.currentQueryIndex = 0));
}
function ng(t) {
  return (P.lFrame.contextLView = Vp(t, P.lFrame.contextLView))[de];
}
function _n() {
  return P.lFrame.selectedIndex;
}
function En(t) {
  P.lFrame.selectedIndex = t;
}
function ui() {
  let t = P.lFrame;
  return oa(t.tView, t.selectedIndex);
}
function Pe() {
  P.lFrame.currentNamespace = Nu;
}
function Le() {
  j_();
}
function j_() {
  P.lFrame.currentNamespace = null;
}
function Yu() {
  return P.lFrame.currentNamespace;
}
var rg = !0;
function da() {
  return rg;
}
function fa(t) {
  rg = t;
}
function ou(t, e = null, n = null, r) {
  let o = Qu(t, e, n, r);
  return (o.resolveInjectorInitializers(), o);
}
function Qu(t, e = null, n = null, r, o = new Set()) {
  let i = [n || ze, Np(t)],
    s;
  return new Xn(i, e || oi(), s || null, o);
}
var Ge = class t {
    static THROW_IF_NOT_FOUND = Yn;
    static NULL = new Zo();
    static create(e, n) {
      if (Array.isArray(e)) return ou({ name: '' }, n, e, '');
      {
        let r = e.name ?? '';
        return ou({ name: r }, e.parent, e.providers, r);
      }
    }
    static ɵprov = _({ token: t, providedIn: 'any', factory: () => M(Eu) });
    static __NG_ELEMENT_ID__ = -1;
  },
  fe = new E(''),
  ut = (() => {
    class t {
      static __NG_ELEMENT_ID__ = V_;
      static __NG_ENV_ID__ = (n) => n;
    }
    return t;
  })(),
  iu = class extends ut {
    _lView;
    constructor(e) {
      (super(), (this._lView = e));
    }
    get destroyed() {
      return ar(this._lView);
    }
    onDestroy(e) {
      let n = this._lView;
      return (Ou(n, e), () => Up(n, e));
    }
  };
function V_() {
  return new iu(L());
}
var og = !1,
  ig = new E(''),
  Qt = (() => {
    class t {
      taskId = 0;
      pendingTasks = new Set();
      destroyed = !1;
      pendingTask = new Se(!1);
      debugTaskTracker = g(ig, { optional: !0 });
      get hasPendingTasks() {
        return this.destroyed ? !1 : this.pendingTask.value;
      }
      get hasPendingTasksObservable() {
        return this.destroyed
          ? new B((n) => {
              (n.next(!1), n.complete());
            })
          : this.pendingTask;
      }
      add() {
        !this.hasPendingTasks && !this.destroyed && this.pendingTask.next(!0);
        let n = this.taskId++;
        return (this.pendingTasks.add(n), this.debugTaskTracker?.add(n), n);
      }
      has(n) {
        return this.pendingTasks.has(n);
      }
      remove(n) {
        (this.pendingTasks.delete(n),
          this.debugTaskTracker?.remove(n),
          this.pendingTasks.size === 0 && this.hasPendingTasks && this.pendingTask.next(!1));
      }
      ngOnDestroy() {
        (this.pendingTasks.clear(),
          this.hasPendingTasks && this.pendingTask.next(!1),
          (this.destroyed = !0),
          this.pendingTask.unsubscribe());
      }
      static ɵprov = _({ token: t, providedIn: 'root', factory: () => new t() });
    }
    return t;
  })(),
  su = class extends ne {
    __isAsync;
    destroyRef = void 0;
    pendingTasks = void 0;
    constructor(e = !1) {
      (super(),
        (this.__isAsync = e),
        Op() &&
          ((this.destroyRef = g(ut, { optional: !0 }) ?? void 0),
          (this.pendingTasks = g(Qt, { optional: !0 }) ?? void 0)));
    }
    emit(e) {
      let n = T(null);
      try {
        super.next(e);
      } finally {
        T(n);
      }
    }
    subscribe(e, n, r) {
      let o = e,
        i = n || (() => null),
        s = r;
      if (e && typeof e == 'object') {
        let c = e;
        ((o = c.next?.bind(c)), (i = c.error?.bind(c)), (s = c.complete?.bind(c)));
      }
      this.__isAsync &&
        ((i = this.wrapInTimeout(i)),
        o && (o = this.wrapInTimeout(o)),
        s && (s = this.wrapInTimeout(s)));
      let a = super.subscribe({ next: o, error: i, complete: s });
      return (e instanceof Ie && e.add(a), a);
    }
    wrapInTimeout(e) {
      return (n) => {
        let r = this.pendingTasks?.add();
        setTimeout(() => {
          try {
            e(n);
          } finally {
            r !== void 0 && this.pendingTasks?.remove(r);
          }
        });
      };
    }
  },
  ue = su;
function Zs(...t) {}
function Ku(t) {
  let e, n;
  function r() {
    t = Zs;
    try {
      (n !== void 0 && typeof cancelAnimationFrame == 'function' && cancelAnimationFrame(n),
        e !== void 0 && clearTimeout(e));
    } catch {}
  }
  return (
    (e = setTimeout(() => {
      (t(), r());
    })),
    typeof requestAnimationFrame == 'function' &&
      (n = requestAnimationFrame(() => {
        (t(), r());
      })),
    () => r()
  );
}
function sg(t) {
  return (
    queueMicrotask(() => t()),
    () => {
      t = Zs;
    }
  );
}
var Ju = 'isAngularZone',
  Yo = Ju + '_ID',
  U_ = 0,
  Fe = class t {
    hasPendingMacrotasks = !1;
    hasPendingMicrotasks = !1;
    isStable = !0;
    onUnstable = new ue(!1);
    onMicrotaskEmpty = new ue(!1);
    onStable = new ue(!1);
    onError = new ue(!1);
    constructor(e) {
      let {
        enableLongStackTrace: n = !1,
        shouldCoalesceEventChangeDetection: r = !1,
        shouldCoalesceRunChangeDetection: o = !1,
        scheduleInRootZone: i = og,
      } = e;
      if (typeof Zone > 'u') throw new D(908, !1);
      Zone.assertZonePatched();
      let s = this;
      ((s._nesting = 0),
        (s._outer = s._inner = Zone.current),
        Zone.TaskTrackingZoneSpec && (s._inner = s._inner.fork(new Zone.TaskTrackingZoneSpec())),
        n && Zone.longStackTraceZoneSpec && (s._inner = s._inner.fork(Zone.longStackTraceZoneSpec)),
        (s.shouldCoalesceEventChangeDetection = !o && r),
        (s.shouldCoalesceRunChangeDetection = o),
        (s.callbackScheduled = !1),
        (s.scheduleInRootZone = i),
        $_(s));
    }
    static isInAngularZone() {
      return typeof Zone < 'u' && Zone.current.get(Ju) === !0;
    }
    static assertInAngularZone() {
      if (!t.isInAngularZone()) throw new D(909, !1);
    }
    static assertNotInAngularZone() {
      if (t.isInAngularZone()) throw new D(909, !1);
    }
    run(e, n, r) {
      return this._inner.run(e, n, r);
    }
    runTask(e, n, r, o) {
      let i = this._inner,
        s = i.scheduleEventTask('NgZoneEvent: ' + o, e, B_, Zs, Zs);
      try {
        return i.runTask(s, n, r);
      } finally {
        i.cancelTask(s);
      }
    }
    runGuarded(e, n, r) {
      return this._inner.runGuarded(e, n, r);
    }
    runOutsideAngular(e) {
      return this._outer.run(e);
    }
  },
  B_ = {};
function Xu(t) {
  if (t._nesting == 0 && !t.hasPendingMicrotasks && !t.isStable)
    try {
      (t._nesting++, t.onMicrotaskEmpty.emit(null));
    } finally {
      if ((t._nesting--, !t.hasPendingMicrotasks))
        try {
          t.runOutsideAngular(() => t.onStable.emit(null));
        } finally {
          t.isStable = !0;
        }
    }
}
function H_(t) {
  if (t.isCheckStableRunning || t.callbackScheduled) return;
  t.callbackScheduled = !0;
  function e() {
    Ku(() => {
      ((t.callbackScheduled = !1),
        au(t),
        (t.isCheckStableRunning = !0),
        Xu(t),
        (t.isCheckStableRunning = !1));
    });
  }
  (t.scheduleInRootZone
    ? Zone.root.run(() => {
        e();
      })
    : t._outer.run(() => {
        e();
      }),
    au(t));
}
function $_(t) {
  let e = () => {
      H_(t);
    },
    n = U_++;
  t._inner = t._inner.fork({
    name: 'angular',
    properties: { [Ju]: !0, [Yo]: n, [Yo + n]: !0 },
    onInvokeTask: (r, o, i, s, a, c) => {
      if (z_(c)) return r.invokeTask(i, s, a, c);
      try {
        return (yp(t), r.invokeTask(i, s, a, c));
      } finally {
        (((t.shouldCoalesceEventChangeDetection && s.type === 'eventTask') ||
          t.shouldCoalesceRunChangeDetection) &&
          e(),
          Dp(t));
      }
    },
    onInvoke: (r, o, i, s, a, c, l) => {
      try {
        return (yp(t), r.invoke(i, s, a, c, l));
      } finally {
        (t.shouldCoalesceRunChangeDetection && !t.callbackScheduled && !G_(c) && e(), Dp(t));
      }
    },
    onHasTask: (r, o, i, s) => {
      (r.hasTask(i, s),
        o === i &&
          (s.change == 'microTask'
            ? ((t._hasPendingMicrotasks = s.microTask), au(t), Xu(t))
            : s.change == 'macroTask' && (t.hasPendingMacrotasks = s.macroTask)));
    },
    onHandleError: (r, o, i, s) => (
      r.handleError(i, s),
      t.runOutsideAngular(() => t.onError.emit(s)),
      !1
    ),
  });
}
function au(t) {
  t._hasPendingMicrotasks ||
  ((t.shouldCoalesceEventChangeDetection || t.shouldCoalesceRunChangeDetection) &&
    t.callbackScheduled === !0)
    ? (t.hasPendingMicrotasks = !0)
    : (t.hasPendingMicrotasks = !1);
}
function yp(t) {
  (t._nesting++, t.isStable && ((t.isStable = !1), t.onUnstable.emit(null)));
}
function Dp(t) {
  (t._nesting--, Xu(t));
}
var Qo = class {
  hasPendingMicrotasks = !1;
  hasPendingMacrotasks = !1;
  isStable = !0;
  onUnstable = new ue();
  onMicrotaskEmpty = new ue();
  onStable = new ue();
  onError = new ue();
  run(e, n, r) {
    return e.apply(n, r);
  }
  runGuarded(e, n, r) {
    return e.apply(n, r);
  }
  runOutsideAngular(e) {
    return e();
  }
  runTask(e, n, r, o) {
    return e.apply(n, r);
  }
};
function z_(t) {
  return ag(t, '__ignore_ng_zone__');
}
function G_(t) {
  return ag(t, '__scheduler_tick__');
}
function ag(t, e) {
  return !Array.isArray(t) || t.length !== 1 ? !1 : t[0]?.data?.[e] === !0;
}
var At = class {
    _console = console;
    handleError(e) {
      this._console.error('ERROR', e);
    }
  },
  Qe = new E('', {
    factory: () => {
      let t = g(Fe),
        e = g(re),
        n;
      return (r) => {
        t.runOutsideAngular(() => {
          e.destroyed && !n
            ? setTimeout(() => {
                throw r;
              })
            : ((n ??= e.get(At)), n.handleError(r));
        });
      };
    },
  }),
  cg = {
    provide: rr,
    useValue: () => {
      let t = g(At, { optional: !0 });
    },
    multi: !0,
  },
  W_ = new E('', {
    factory: () => {
      let t = g(fe).defaultView;
      if (!t) return;
      let e = g(Qe),
        n = (i) => {
          (e(i.reason), i.preventDefault());
        },
        r = (i) => {
          (i.error ? e(i.error) : e(new Error(i.message, { cause: i })), i.preventDefault());
        },
        o = () => {
          (t.addEventListener('unhandledrejection', n), t.addEventListener('error', r));
        };
      (typeof Zone < 'u' ? Zone.root.run(o) : o(),
        g(ut).onDestroy(() => {
          (t.removeEventListener('error', r), t.removeEventListener('unhandledrejection', n));
        }));
    },
  });
function ed() {
  return gn([
    Ap(() => {
      g(W_);
    }),
  ]);
}
function U(t, e) {
  let [n, r, o] = Fl(t, e?.equal),
    i = n,
    s = i[De];
  return ((i.set = r), (i.update = o), (i.asReadonly = ha.bind(i)), i);
}
function ha() {
  let t = this[De];
  if (t.readonlyFn === void 0) {
    let e = () => this();
    ((e[De] = t), (t.readonlyFn = e));
  }
  return t.readonlyFn;
}
var er = class {},
  di = new E('', { factory: () => !0 });
var td = new E(''),
  fi = (() => {
    class t {
      internalPendingTasks = g(Qt);
      scheduler = g(er);
      errorHandler = g(Qe);
      add() {
        let n = this.internalPendingTasks.add();
        return () => {
          this.internalPendingTasks.has(n) &&
            (this.scheduler.notify(11), this.internalPendingTasks.remove(n));
        };
      }
      run(n) {
        let r = this.add();
        n().catch(this.errorHandler).finally(r);
      }
      static ɵprov = _({ token: t, providedIn: 'root', factory: () => new t() });
    }
    return t;
  })(),
  nd = (() => {
    class t {
      static ɵprov = _({ token: t, providedIn: 'root', factory: () => new cu() });
    }
    return t;
  })(),
  cu = class {
    dirtyEffectCount = 0;
    queues = new Map();
    add(e) {
      (this.enqueue(e), this.schedule(e));
    }
    schedule(e) {
      e.dirty && this.dirtyEffectCount++;
    }
    remove(e) {
      let n = e.zone,
        r = this.queues.get(n);
      r.has(e) && (r.delete(e), e.dirty && this.dirtyEffectCount--);
    }
    enqueue(e) {
      let n = e.zone;
      this.queues.has(n) || this.queues.set(n, new Set());
      let r = this.queues.get(n);
      r.has(e) || r.add(e);
    }
    flush() {
      for (; this.dirtyEffectCount > 0;) {
        let e = !1;
        for (let [n, r] of this.queues)
          n === null ? (e ||= this.flushQueue(r)) : (e ||= n.run(() => this.flushQueue(r)));
        e || (this.dirtyEffectCount = 0);
      }
    }
    flushQueue(e) {
      let n = !1;
      for (let r of e) r.dirty && (this.dirtyEffectCount--, (n = !0), r.run());
      return n;
    }
  },
  lu = class {
    [De];
    constructor(e) {
      this[De] = e;
    }
    destroy() {
      this[De].destroy();
    }
  };
function Ci(t) {
  return { toString: t }.toString();
}
function tE(t) {
  return typeof t == 'function';
}
function Ug(t, e, n, r) {
  e !== null ? e.applyValueToInputSignal(e, r) : (t[n] = r);
}
var Ea = class {
    previousValue;
    currentValue;
    firstChange;
    constructor(e, n, r) {
      ((this.previousValue = e), (this.currentValue = n), (this.firstChange = r));
    }
    isFirstChange() {
      return this.firstChange;
    }
  },
  wn = (() => {
    let t = () => Bg;
    return ((t.ngInherit = !0), t);
  })();
function Bg(t) {
  return (t.type.prototype.ngOnChanges && (t.setInput = rE), nE);
}
function nE() {
  let t = $g(this),
    e = t?.current;
  if (e) {
    let n = t.previous;
    if (n === pn) t.previous = e;
    else for (let r in e) n[r] = e[r];
    ((t.current = null), this.ngOnChanges(e));
  }
}
function rE(t, e, n, r, o) {
  let i = this.declaredInputs[r],
    s = $g(t) || oE(t, { previous: pn, current: null }),
    a = s.current || (s.current = {}),
    c = s.previous,
    l = c[i];
  ((a[i] = new Ea(l && l.currentValue, n, c === pn)), Ug(t, e, o, n));
}
var Hg = '__ngSimpleChanges__';
function $g(t) {
  return t[Hg] || null;
}
function oE(t, e) {
  return (t[Hg] = e);
}
var lg = [];
var Z = function (t, e = null, n) {
    for (let r = 0; r < lg.length; r++) {
      let o = lg[r];
      o(t, e, n);
    }
  },
  H = (function (t) {
    return (
      (t[(t.TemplateCreateStart = 0)] = 'TemplateCreateStart'),
      (t[(t.TemplateCreateEnd = 1)] = 'TemplateCreateEnd'),
      (t[(t.TemplateUpdateStart = 2)] = 'TemplateUpdateStart'),
      (t[(t.TemplateUpdateEnd = 3)] = 'TemplateUpdateEnd'),
      (t[(t.LifecycleHookStart = 4)] = 'LifecycleHookStart'),
      (t[(t.LifecycleHookEnd = 5)] = 'LifecycleHookEnd'),
      (t[(t.OutputStart = 6)] = 'OutputStart'),
      (t[(t.OutputEnd = 7)] = 'OutputEnd'),
      (t[(t.BootstrapApplicationStart = 8)] = 'BootstrapApplicationStart'),
      (t[(t.BootstrapApplicationEnd = 9)] = 'BootstrapApplicationEnd'),
      (t[(t.BootstrapComponentStart = 10)] = 'BootstrapComponentStart'),
      (t[(t.BootstrapComponentEnd = 11)] = 'BootstrapComponentEnd'),
      (t[(t.ChangeDetectionStart = 12)] = 'ChangeDetectionStart'),
      (t[(t.ChangeDetectionEnd = 13)] = 'ChangeDetectionEnd'),
      (t[(t.ChangeDetectionSyncStart = 14)] = 'ChangeDetectionSyncStart'),
      (t[(t.ChangeDetectionSyncEnd = 15)] = 'ChangeDetectionSyncEnd'),
      (t[(t.AfterRenderHooksStart = 16)] = 'AfterRenderHooksStart'),
      (t[(t.AfterRenderHooksEnd = 17)] = 'AfterRenderHooksEnd'),
      (t[(t.ComponentStart = 18)] = 'ComponentStart'),
      (t[(t.ComponentEnd = 19)] = 'ComponentEnd'),
      (t[(t.DeferBlockStateStart = 20)] = 'DeferBlockStateStart'),
      (t[(t.DeferBlockStateEnd = 21)] = 'DeferBlockStateEnd'),
      (t[(t.DynamicComponentStart = 22)] = 'DynamicComponentStart'),
      (t[(t.DynamicComponentEnd = 23)] = 'DynamicComponentEnd'),
      (t[(t.HostBindingsUpdateStart = 24)] = 'HostBindingsUpdateStart'),
      (t[(t.HostBindingsUpdateEnd = 25)] = 'HostBindingsUpdateEnd'),
      t
    );
  })(H || {});
function iE(t, e, n) {
  let { ngOnChanges: r, ngOnInit: o, ngDoCheck: i } = e.type.prototype;
  if (r) {
    let s = Bg(e);
    ((n.preOrderHooks ??= []).push(t, s), (n.preOrderCheckHooks ??= []).push(t, s));
  }
  (o && (n.preOrderHooks ??= []).push(0 - t, o),
    i && ((n.preOrderHooks ??= []).push(t, i), (n.preOrderCheckHooks ??= []).push(t, i)));
}
function zg(t, e) {
  for (let n = e.directiveStart, r = e.directiveEnd; n < r; n++) {
    let i = t.data[n].type.prototype,
      {
        ngAfterContentInit: s,
        ngAfterContentChecked: a,
        ngAfterViewInit: c,
        ngAfterViewChecked: l,
        ngOnDestroy: u,
      } = i;
    (s && (t.contentHooks ??= []).push(-n, s),
      a && ((t.contentHooks ??= []).push(n, a), (t.contentCheckHooks ??= []).push(n, a)),
      c && (t.viewHooks ??= []).push(-n, c),
      l && ((t.viewHooks ??= []).push(n, l), (t.viewCheckHooks ??= []).push(n, l)),
      u != null && (t.destroyHooks ??= []).push(n, u));
  }
}
function ma(t, e, n) {
  Gg(t, e, 3, n);
}
function va(t, e, n, r) {
  (t[R] & 3) === n && Gg(t, e, n, r);
}
function rd(t, e) {
  let n = t[R];
  (n & 3) === e && ((n &= 16383), (n += 1), (t[R] = n));
}
function Gg(t, e, n, r) {
  let o = r !== void 0 ? t[ir] & 65535 : 0,
    i = r ?? -1,
    s = e.length - 1,
    a = 0;
  for (let c = o; c < s; c++)
    if (typeof e[c + 1] == 'number') {
      if (((a = e[c]), r != null && a >= r)) break;
    } else
      (e[c] < 0 && (t[ir] += 65536),
        (a < i || i == -1) && (sE(t, n, e, c), (t[ir] = (t[ir] & 4294901760) + c + 2)),
        c++);
}
function ug(t, e) {
  Z(H.LifecycleHookStart, t, e);
  let n = T(null);
  try {
    e.call(t);
  } finally {
    (T(n), Z(H.LifecycleHookEnd, t, e));
  }
}
function sE(t, e, n, r) {
  let o = n[r] < 0,
    i = n[r + 1],
    s = o ? -n[r] : n[r],
    a = t[s];
  o ? t[R] >> 14 < t[ir] >> 16 && (t[R] & 3) === e && ((t[R] += 16384), ug(a, i)) : ug(a, i);
}
var eo = -1,
  lr = class {
    factory;
    name;
    injectImpl;
    resolving = !1;
    canSeeViewProviders;
    multi;
    componentProviders;
    index;
    providerFactory;
    constructor(e, n, r, o) {
      ((this.factory = e), (this.name = o), (this.canSeeViewProviders = n), (this.injectImpl = r));
    }
  };
function aE(t) {
  return (t.flags & 8) !== 0;
}
function cE(t) {
  return (t.flags & 16) !== 0;
}
function lE(t, e, n) {
  let r = 0;
  for (; r < n.length;) {
    let o = n[r];
    if (typeof o == 'number') {
      if (o !== 0) break;
      r++;
      let i = n[r++],
        s = n[r++],
        a = n[r++];
      t.setAttribute(e, s, a, i);
    } else {
      let i = o,
        s = n[++r];
      (uE(i) ? t.setProperty(e, i, s) : t.setAttribute(e, i, s), r++);
    }
  }
  return r;
}
function Wg(t) {
  return t === 3 || t === 4 || t === 6;
}
function uE(t) {
  return t.charCodeAt(0) === 64;
}
function to(t, e) {
  if (!(e === null || e.length === 0))
    if (t === null || t.length === 0) t = e.slice();
    else {
      let n = -1;
      for (let r = 0; r < e.length; r++) {
        let o = e[r];
        typeof o == 'number'
          ? (n = o)
          : n === 0 || (n === -1 || n === 2 ? dg(t, n, o, null, e[++r]) : dg(t, n, o, null, null));
      }
    }
  return t;
}
function dg(t, e, n, r, o) {
  let i = 0,
    s = t.length;
  if (e === -1) s = -1;
  else
    for (; i < t.length;) {
      let a = t[i++];
      if (typeof a == 'number') {
        if (a === e) {
          s = -1;
          break;
        } else if (a > e) {
          s = i - 1;
          break;
        }
      }
    }
  for (; i < t.length;) {
    let a = t[i];
    if (typeof a == 'number') break;
    if (a === n) {
      o !== null && (t[i + 1] = o);
      return;
    }
    (i++, o !== null && i++);
  }
  (s !== -1 && (t.splice(s, 0, e), (i = s + 1)),
    t.splice(i++, 0, n),
    o !== null && t.splice(i++, 0, o));
}
function qg(t) {
  return t !== eo;
}
function Ca(t) {
  return t & 32767;
}
function dE(t) {
  return t >> 16;
}
function ba(t, e) {
  let n = dE(t),
    r = e;
  for (; n > 0;) ((r = r[or]), n--);
  return r;
}
var hd = !0;
function fg(t) {
  let e = hd;
  return ((hd = t), e);
}
var fE = 256,
  Zg = fE - 1,
  Yg = 5,
  hE = 0,
  Rt = {};
function pE(t, e, n) {
  let r;
  (typeof n == 'string' ? (r = n.charCodeAt(0) || 0) : n.hasOwnProperty(nr) && (r = n[nr]),
    r == null && (r = n[nr] = hE++));
  let o = r & Zg,
    i = 1 << o;
  e.data[t + (o >> Yg)] |= i;
}
function wa(t, e) {
  let n = Qg(t, e);
  if (n !== -1) return n;
  let r = e[A];
  r.firstCreatePass &&
    ((t.injectorIndex = e.length), od(r.data, t), od(e, null), od(r.blueprint, null));
  let o = Hd(t, e),
    i = t.injectorIndex;
  if (qg(o)) {
    let s = Ca(o),
      a = ba(o, e),
      c = a[A].data;
    for (let l = 0; l < 8; l++) e[i + l] = a[s + l] | c[s + l];
  }
  return ((e[i + 8] = o), i);
}
function od(t, e) {
  t.push(0, 0, 0, 0, 0, 0, 0, 0, e);
}
function Qg(t, e) {
  return t.injectorIndex === -1 ||
    (t.parent && t.parent.injectorIndex === t.injectorIndex) ||
    e[t.injectorIndex + 8] === null
    ? -1
    : t.injectorIndex;
}
function Hd(t, e) {
  if (t.parent && t.parent.injectorIndex !== -1) return t.parent.injectorIndex;
  let n = 0,
    r = null,
    o = e;
  for (; o !== null;) {
    if (((r = tm(o)), r === null)) return eo;
    if ((n++, (o = o[or]), r.injectorIndex !== -1)) return r.injectorIndex | (n << 16);
  }
  return eo;
}
function pd(t, e, n) {
  pE(t, e, n);
}
function gE(t, e) {
  if (e === 'class') return t.classes;
  if (e === 'style') return t.styles;
  let n = t.attrs;
  if (n) {
    let r = n.length,
      o = 0;
    for (; o < r;) {
      let i = n[o];
      if (Wg(i)) break;
      if (i === 0) o = o + 2;
      else if (typeof i == 'number') for (o++; o < r && typeof n[o] == 'string';) o++;
      else {
        if (i === e) return n[o + 1];
        o = o + 2;
      }
    }
  }
  return null;
}
function Kg(t, e, n) {
  if (n & 8 || t !== void 0) return t;
  Xs(e, 'NodeInjector');
}
function Jg(t, e, n, r) {
  if ((n & 8 && r === void 0 && (r = null), (n & 3) === 0)) {
    let o = t[Wt],
      i = $e(void 0);
    try {
      return o ? o.get(e, r, n & 8) : Du(e, r, n & 8);
    } finally {
      $e(i);
    }
  }
  return Kg(r, e, n);
}
function Xg(t, e, n, r = 0, o) {
  if (t !== null) {
    if (e[R] & 2048 && !(r & 2)) {
      let s = DE(t, e, n, r, Rt);
      if (s !== Rt) return s;
    }
    let i = em(t, e, n, r, Rt);
    if (i !== Rt) return i;
  }
  return Jg(e, n, r, o);
}
function em(t, e, n, r, o) {
  let i = vE(n);
  if (typeof i == 'function') {
    if (!qu(e, t, r)) return r & 1 ? Kg(o, n, r) : Jg(e, n, r, o);
    try {
      let s;
      if (((s = i(r)), s == null && !(r & 8))) Xs(n);
      else return s;
    } finally {
      Zu();
    }
  } else if (typeof i == 'number') {
    let s = null,
      a = Qg(t, e),
      c = eo,
      l = r & 1 ? e[We][st] : null;
    for (
      (a === -1 || r & 4) &&
      ((c = a === -1 ? Hd(t, e) : e[a + 8]),
      c === eo || !pg(r, !1) ? (a = -1) : ((s = e[A]), (a = Ca(c)), (e = ba(c, e))));
      a !== -1;
    ) {
      let u = e[A];
      if (hg(i, a, u.data)) {
        let d = mE(a, e, n, s, r, l);
        if (d !== Rt) return d;
      }
      ((c = e[a + 8]),
        c !== eo && pg(r, e[A].data[a + 8] === l) && hg(i, a, e)
          ? ((s = u), (a = Ca(c)), (e = ba(c, e)))
          : (a = -1));
    }
  }
  return o;
}
function mE(t, e, n, r, o, i) {
  let s = e[A],
    a = s.data[t + 8],
    c = r == null ? Yt(a) && hd : r != s && (a.type & 3) !== 0,
    l = o & 1 && i === a,
    u = ya(a, s, n, c, l);
  return u !== null ? mi(e, s, u, a, o) : Rt;
}
function ya(t, e, n, r, o) {
  let i = t.providerIndexes,
    s = e.data,
    a = i & 1048575,
    c = t.directiveStart,
    l = t.directiveEnd,
    u = i >> 20,
    d = r ? a : a + u,
    f = o ? a + u : l;
  for (let h = d; h < f; h++) {
    let v = s[h];
    if ((h < c && n === v) || (h >= c && v.type === n)) return h;
  }
  if (o) {
    let h = s[c];
    if (h && xt(h) && h.type === n) return c;
  }
  return null;
}
function mi(t, e, n, r, o) {
  let i = t[n],
    s = e.data;
  if (i instanceof lr) {
    let a = i;
    if (a.resolving) throw yu('');
    let c = fg(a.canSeeViewProviders);
    a.resolving = !0;
    let l = s[n].type || s[n],
      u,
      d = a.injectImpl ? $e(a.injectImpl) : null,
      f = qu(t, r, 0);
    try {
      ((i = t[n] = a.factory(void 0, o, s, t, r)),
        e.firstCreatePass && n >= r.directiveStart && iE(n, s[n], e));
    } finally {
      (d !== null && $e(d), fg(c), (a.resolving = !1), Zu());
    }
  }
  return i;
}
function vE(t) {
  if (typeof t == 'string') return t.charCodeAt(0) || 0;
  let e = t.hasOwnProperty(nr) ? t[nr] : void 0;
  return typeof e == 'number' ? (e >= 0 ? e & Zg : yE) : e;
}
function hg(t, e, n) {
  let r = 1 << t;
  return !!(n[e + (t >> Yg)] & r);
}
function pg(t, e) {
  return !(t & 2) && !(t & 1 && e);
}
var cr = class {
  _tNode;
  _lView;
  constructor(e, n) {
    ((this._tNode = e), (this._lView = n));
  }
  get(e, n, r) {
    return Xg(this._tNode, this._lView, e, Qn(r), n);
  }
};
function yE() {
  return new cr(xe(), L());
}
function pr(t) {
  return Ci(() => {
    let e = t.prototype.constructor,
      n = e[qo] || gd(e),
      r = Object.prototype,
      o = Object.getPrototypeOf(t.prototype).constructor;
    for (; o && o !== r;) {
      let i = o[qo] || gd(o);
      if (i && i !== n) return i;
      o = Object.getPrototypeOf(o);
    }
    return (i) => new i();
  });
}
function gd(t) {
  return du(t)
    ? () => {
        let e = gd(Me(t));
        return e && e();
      }
    : Kn(t);
}
function DE(t, e, n, r, o) {
  let i = t,
    s = e;
  for (; i !== null && s !== null && s[R] & 2048 && !Kr(s);) {
    let a = em(i, s, n, r | 2, Rt);
    if (a !== Rt) return a;
    let c = i.parent;
    if (!c) {
      let l = s[Tu];
      if (l) {
        let u = l.get(n, Rt, r & -5);
        if (u !== Rt) return u;
      }
      ((c = tm(s)), (s = s[or]));
    }
    i = c;
  }
  return o;
}
function tm(t) {
  let e = t[A],
    n = e.type;
  return n === 2 ? e.declTNode : n === 1 ? t[st] : null;
}
function bi(t) {
  return gE(xe(), t);
}
function _E() {
  return io(xe(), L());
}
function io(t, e) {
  return new Ke(_t(t, e));
}
var Ke = (() => {
  class t {
    nativeElement;
    constructor(n) {
      this.nativeElement = n;
    }
    static __NG_ELEMENT_ID__ = _E;
  }
  return t;
})();
function EE(t) {
  return t instanceof Ke ? t.nativeElement : t;
}
function CE() {
  return this._results[Symbol.iterator]();
}
var Ia = class {
  _emitDistinctChangesOnly;
  dirty = !0;
  _onDirty = void 0;
  _results = [];
  _changesDetected = !1;
  _changes = void 0;
  length = 0;
  first = void 0;
  last = void 0;
  get changes() {
    return (this._changes ??= new ne());
  }
  constructor(e = !1) {
    this._emitDistinctChangesOnly = e;
  }
  get(e) {
    return this._results[e];
  }
  map(e) {
    return this._results.map(e);
  }
  filter(e) {
    return this._results.filter(e);
  }
  find(e) {
    return this._results.find(e);
  }
  reduce(e, n) {
    return this._results.reduce(e, n);
  }
  forEach(e) {
    this._results.forEach(e);
  }
  some(e) {
    return this._results.some(e);
  }
  toArray() {
    return this._results.slice();
  }
  toString() {
    return this._results.toString();
  }
  reset(e, n) {
    this.dirty = !1;
    let r = Sp(e);
    (this._changesDetected = !Ip(this._results, r, n)) &&
      ((this._results = r),
      (this.length = r.length),
      (this.last = r[this.length - 1]),
      (this.first = r[0]));
  }
  notifyOnChanges() {
    this._changes !== void 0 &&
      (this._changesDetected || !this._emitDistinctChangesOnly) &&
      this._changes.next(this);
  }
  onDirty(e) {
    this._onDirty = e;
  }
  setDirty() {
    ((this.dirty = !0), this._onDirty?.());
  }
  destroy() {
    this._changes !== void 0 && (this._changes.complete(), this._changes.unsubscribe());
  }
  [Symbol.iterator] = CE;
};
function nm(t) {
  return (t.flags & 128) === 128;
}
var $d = (function (t) {
    return (
      (t[(t.OnPush = 0)] = 'OnPush'),
      (t[(t.Eager = 1)] = 'Eager'),
      (t[(t.Default = 1)] = 'Default'),
      t
    );
  })($d || {}),
  rm = new Map(),
  bE = 0;
function wE() {
  return bE++;
}
function IE(t) {
  rm.set(t[qt], t);
}
function md(t) {
  rm.delete(t[qt]);
}
var gg = '__ngContext__';
function no(t, e) {
  Zt(e) ? ((t[gg] = e[qt]), IE(e)) : (t[gg] = e);
}
function om(t) {
  return sm(t[Qr]);
}
function im(t) {
  return sm(t[it]);
}
function sm(t) {
  for (; t !== null && !Dt(t);) t = t[it];
  return t;
}
var SE;
function zd(t) {
  SE = t;
}
var ja = new E('', { factory: () => TE }),
  TE = 'ng';
var Va = new E(''),
  wi = new E('', { providedIn: 'platform', factory: () => 'unknown' });
var Ii = new E('', {
  factory: () => g(fe).body?.querySelector('[ngCspNonce]')?.getAttribute('ngCspNonce') || null,
});
var am = 'r';
var cm = 'di';
var lm = !1,
  um = new E('', { factory: () => lm });
var mg = new WeakMap();
function ME(t, e) {
  if (t == null || typeof t != 'object') return;
  let n = mg.get(t);
  (n || ((n = new WeakSet()), mg.set(t, n)), n.add(e));
}
var AE = (t, e, n, r) => {};
function NE(t, e, n, r) {
  AE(t, e, n, r);
}
function Gd(t) {
  return (t.flags & 32) === 32;
}
var xE = () => null;
function dm(t, e, n = !1) {
  return xE(t, e, n);
}
function fm(t, e) {
  let n = t.contentQueries;
  if (n !== null) {
    let r = T(null);
    try {
      for (let o = 0; o < n.length; o += 2) {
        let i = n[o],
          s = n[o + 1];
        if (s !== -1) {
          let a = t.data[s];
          (ca(i), a.contentQueries(2, e[s], s));
        }
      }
    } finally {
      T(r);
    }
  }
}
function vd(t, e, n) {
  ca(0);
  let r = T(null);
  try {
    e(t, n);
  } finally {
    T(r);
  }
}
function hm(t, e, n) {
  if (Au(e)) {
    let r = T(null);
    try {
      let o = e.directiveStart,
        i = e.directiveEnd;
      for (let s = o; s < i; s++) {
        let a = t.data[s];
        if (a.contentQueries) {
          let c = n[s];
          a.contentQueries(1, c, s);
        }
      }
    } finally {
      T(r);
    }
  }
}
var Ct = (function (t) {
  return (
    (t[(t.Emulated = 0)] = 'Emulated'),
    (t[(t.None = 2)] = 'None'),
    (t[(t.ShadowDom = 3)] = 'ShadowDom'),
    (t[(t.ExperimentalIsolatedShadowDom = 4)] = 'ExperimentalIsolatedShadowDom'),
    t
  );
})(Ct || {});
var pa;
function RE() {
  if (pa === void 0 && ((pa = null), Ko.trustedTypes))
    try {
      pa = Ko.trustedTypes.createPolicy('angular#unsafe-bypass', {
        createHTML: (t) => t,
        createScript: (t) => t,
        createScriptURL: (t) => t,
      });
    } catch {}
  return pa;
}
function vg(t) {
  return RE()?.createScriptURL(t) || t;
}
var Sa = class {
  changingThisBreaksApplicationSecurity;
  constructor(e) {
    this.changingThisBreaksApplicationSecurity = e;
  }
  toString() {
    return `SafeValue must use [property]=binding: ${this.changingThisBreaksApplicationSecurity} (see ${Ys})`;
  }
};
function Ua(t) {
  return t instanceof Sa ? t.changingThisBreaksApplicationSecurity : t;
}
function Wd(t, e) {
  let n = pm(t);
  if (n != null && n !== e) {
    if (n === 'ResourceURL' && e === 'URL') return !0;
    throw new Error(`Required a safe ${e}, got a ${n} (see ${Ys})`);
  }
  return n === e;
}
function pm(t) {
  return (t instanceof Sa && t.getTypeName()) || null;
}
var kE = /^(?!javascript:)(?:[a-z0-9+.-]+:|[^&:\/?#]*(?:[\/?#]|$))/i;
function gm(t) {
  return ((t = String(t)), t.match(kE) ? t : 'unsafe:' + t);
}
function OE(t, e) {
  return t.createText(e);
}
function FE(t, e, n) {
  t.setValue(e, n);
}
function mm(t, e, n) {
  return t.createElement(e, n);
}
function Ta(t, e, n, r, o) {
  t.insertBefore(e, n, r, o);
}
function vm(t, e, n) {
  t.appendChild(e, n);
}
function yg(t, e, n, r, o) {
  r !== null ? Ta(t, e, n, r, o) : vm(t, e, n);
}
function ym(t, e, n, r) {
  t.removeChild(null, e, n, r);
}
function PE(t, e, n) {
  t.setAttribute(e, 'style', n);
}
function LE(t, e, n) {
  n === '' ? t.removeAttribute(e, 'class') : t.setAttribute(e, 'class', n);
}
function Dm(t, e, n) {
  let { mergedAttrs: r, classes: o, styles: i } = n;
  (r !== null && lE(t, e, r), o !== null && LE(t, e, o), i !== null && PE(t, e, i));
}
var Ba = (function (t) {
  return (
    (t[(t.NONE = 0)] = 'NONE'),
    (t[(t.HTML = 1)] = 'HTML'),
    (t[(t.STYLE = 2)] = 'STYLE'),
    (t[(t.SCRIPT = 3)] = 'SCRIPT'),
    (t[(t.URL = 4)] = 'URL'),
    (t[(t.RESOURCE_URL = 5)] = 'RESOURCE_URL'),
    (t[(t.ATTRIBUTE_NO_BINDING = 6)] = 'ATTRIBUTE_NO_BINDING'),
    t
  );
})(Ba || {});
function Kt(t) {
  let e = Em();
  return e ? e.sanitize(Ba.URL, t) || '' : Wd(t, 'URL') ? Ua(t) : gm(Js(t));
}
function _m(t) {
  let e = Em();
  if (e) return vg(e.sanitize(Ba.RESOURCE_URL, t) || '');
  if (Wd(t, 'ResourceURL')) return vg(Ua(t));
  throw new D(904, !1);
}
var jE = {
  embed: { src: !0 },
  frame: { src: !0 },
  iframe: { src: !0 },
  media: { src: !0 },
  base: { href: !0 },
  link: { href: !0 },
  object: { data: !0, codebase: !0 },
};
function VE(t, e) {
  return jE[t.toLowerCase()]?.[e.toLowerCase()] === !0 ? _m : Kt;
}
function qd(t, e, n) {
  return VE(e, n)(t);
}
function Em() {
  let t = L();
  return t && t[yt].sanitizer;
}
function Si(t) {
  return t.ownerDocument;
}
function Cm(t) {
  return t instanceof Function ? t() : t;
}
function UE(t, e, n) {
  let r = t.length;
  for (;;) {
    let o = t.indexOf(e, n);
    if (o === -1) return o;
    if (o === 0 || t.charCodeAt(o - 1) <= 32) {
      let i = e.length;
      if (o + i === r || t.charCodeAt(o + i) <= 32) return o;
    }
    n = o + 1;
  }
}
var bm = 'ng-template';
function BE(t, e, n, r) {
  let o = 0;
  if (r) {
    for (; o < e.length && typeof e[o] == 'string'; o += 2)
      if (e[o] === 'class' && UE(e[o + 1].toLowerCase(), n, 0) !== -1) return !0;
  } else if (Zd(t)) return !1;
  if (((o = e.indexOf(1, o)), o > -1)) {
    let i;
    for (; ++o < e.length && typeof (i = e[o]) == 'string';) if (i.toLowerCase() === n) return !0;
  }
  return !1;
}
function Zd(t) {
  return t.type === 4 && t.value !== bm;
}
function HE(t, e, n) {
  let r = t.type === 4 && !n ? bm : t.value;
  return e === r;
}
function $E(t, e, n) {
  let r = 4,
    o = t.attrs,
    i = o !== null ? WE(o) : 0,
    s = !1;
  for (let a = 0; a < e.length; a++) {
    let c = e[a];
    if (typeof c == 'number') {
      if (!s && !Et(r) && !Et(c)) return !1;
      if (s && Et(c)) continue;
      ((s = !1), (r = c | (r & 1)));
      continue;
    }
    if (!s)
      if (r & 4) {
        if (((r = 2 | (r & 1)), (c !== '' && !HE(t, c, n)) || (c === '' && e.length === 1))) {
          if (Et(r)) return !1;
          s = !0;
        }
      } else if (r & 8) {
        if (o === null || !BE(t, o, c, n)) {
          if (Et(r)) return !1;
          s = !0;
        }
      } else {
        let l = e[++a],
          u = zE(c, o, Zd(t), n);
        if (u === -1) {
          if (Et(r)) return !1;
          s = !0;
          continue;
        }
        if (l !== '') {
          let d;
          if ((u > i ? (d = '') : (d = o[u + 1].toLowerCase()), r & 2 && l !== d)) {
            if (Et(r)) return !1;
            s = !0;
          }
        }
      }
  }
  return Et(r) || s;
}
function Et(t) {
  return (t & 1) === 0;
}
function zE(t, e, n, r) {
  if (e === null) return -1;
  let o = 0;
  if (r || !n) {
    let i = !1;
    for (; o < e.length;) {
      let s = e[o];
      if (s === t) return o;
      if (s === 3 || s === 6) i = !0;
      else if (s === 1 || s === 2) {
        let a = e[++o];
        for (; typeof a == 'string';) a = e[++o];
        continue;
      } else {
        if (s === 4) break;
        if (s === 0) {
          o += 4;
          continue;
        }
      }
      o += i ? 1 : 2;
    }
    return -1;
  } else return qE(e, t);
}
function GE(t, e, n = !1) {
  for (let r = 0; r < e.length; r++) if ($E(t, e[r], n)) return !0;
  return !1;
}
function WE(t) {
  for (let e = 0; e < t.length; e++) {
    let n = t[e];
    if (Wg(n)) return e;
  }
  return t.length;
}
function qE(t, e) {
  let n = t.indexOf(4);
  if (n > -1)
    for (n++; n < t.length;) {
      let r = t[n];
      if (typeof r == 'number') return -1;
      if (r === e) return n;
      n++;
    }
  return -1;
}
function Dg(t, e) {
  return t ? ':not(' + e.trim() + ')' : e;
}
function ZE(t) {
  let e = t[0],
    n = 1,
    r = 2,
    o = '',
    i = !1;
  for (; n < t.length;) {
    let s = t[n];
    if (typeof s == 'string')
      if (r & 2) {
        let a = t[++n];
        o += '[' + s + (a.length > 0 ? '="' + a + '"' : '') + ']';
      } else r & 8 ? (o += '.' + s) : r & 4 && (o += ' ' + s);
    else (o !== '' && !Et(s) && ((e += Dg(i, o)), (o = '')), (r = s), (i = i || !Et(r)));
    n++;
  }
  return (o !== '' && (e += Dg(i, o)), e);
}
function YE(t) {
  return t.map(ZE).join(',');
}
function QE(t) {
  let e = [],
    n = [],
    r = 1,
    o = 2;
  for (; r < t.length;) {
    let i = t[r];
    if (typeof i == 'string') o === 2 ? i !== '' && e.push(i, t[++r]) : o === 8 && n.push(i);
    else {
      if (!Et(o)) break;
      o = i;
    }
    r++;
  }
  return (n.length && e.push(1, ...n), e);
}
var bt = {};
function Yd(t, e, n, r, o, i, s, a, c, l, u) {
  let d = Ee + r,
    f = d + o,
    h = KE(d, f),
    v = typeof l == 'function' ? l() : l;
  return (h[A] = {
    type: t,
    blueprint: h,
    template: n,
    queries: null,
    viewQuery: a,
    declTNode: e,
    data: h.slice().fill(null, d),
    bindingStartIndex: d,
    expandoStartIndex: f,
    hostBindingOpCodes: null,
    firstCreatePass: !0,
    firstUpdatePass: !0,
    staticViewQueries: !1,
    staticContentQueries: !1,
    preOrderHooks: null,
    preOrderCheckHooks: null,
    contentHooks: null,
    contentCheckHooks: null,
    viewHooks: null,
    viewCheckHooks: null,
    destroyHooks: null,
    cleanup: null,
    contentQueries: null,
    components: null,
    directiveRegistry: typeof i == 'function' ? i() : i,
    pipeRegistry: typeof s == 'function' ? s() : s,
    firstChild: null,
    schemas: c,
    consts: v,
    incompleteFirstPass: !1,
    ssrId: u,
  });
}
function KE(t, e) {
  let n = [];
  for (let r = 0; r < e; r++) n.push(r < t ? null : bt);
  return n;
}
function JE(t) {
  let e = t.tView;
  return e === null || e.incompleteFirstPass
    ? (t.tView = Yd(
        1,
        null,
        t.template,
        t.decls,
        t.vars,
        t.directiveDefs,
        t.pipeDefs,
        t.viewQuery,
        t.schemas,
        t.consts,
        t.id,
      ))
    : e;
}
function Qd(t, e, n, r, o, i, s, a, c, l, u) {
  let d = e.blueprint.slice();
  return (
    (d[vt] = o),
    (d[R] = r | 4 | 128 | 8 | 64 | 1024),
    (l !== null || (t && t[R] & 2048)) && (d[R] |= 2048),
    Ru(d),
    (d[ve] = d[or] = t),
    (d[de] = n),
    (d[yt] = s || (t && t[yt])),
    (d[ee] = a || (t && t[ee])),
    (d[Wt] = c || (t && t[Wt]) || null),
    (d[st] = i),
    (d[qt] = wE()),
    (d[Zr] = u),
    (d[Tu] = l),
    (d[We] = e.type == 2 ? t[We] : d),
    d
  );
}
function XE(t, e, n) {
  let r = _t(e, t),
    o = JE(n),
    i = t[yt].rendererFactory,
    s = Kd(t, Qd(t, o, null, wm(n), r, e, null, i.createRenderer(r, n), null, null, null));
  return (t[e.index] = s);
}
function wm(t) {
  let e = 16;
  return (t.signals ? (e = 4096) : t.onPush && (e = 64), e);
}
function Im(t, e, n, r) {
  if (n === 0) return -1;
  let o = e.length;
  for (let i = 0; i < n; i++) (e.push(r), t.blueprint.push(r), t.data.push(null));
  return o;
}
function Kd(t, e) {
  return (t[Qr] ? (t[Su][it] = e) : (t[Qr] = e), (t[Su] = e), e);
}
function N(t = 1) {
  Sm(pe(), L(), _n() + t, !1);
}
function Sm(t, e, n, r) {
  if (!r)
    if ((e[R] & 3) === 3) {
      let i = t.preOrderCheckHooks;
      i !== null && ma(e, i, n);
    } else {
      let i = t.preOrderHooks;
      i !== null && va(e, i, 0, n);
    }
  En(n);
}
var Ha = (function (t) {
  return (
    (t[(t.None = 0)] = 'None'),
    (t[(t.SignalBased = 1)] = 'SignalBased'),
    (t[(t.HasDecoratorInputTransform = 2)] = 'HasDecoratorInputTransform'),
    t
  );
})(Ha || {});
function yd(t, e, n, r) {
  let o = T(null);
  try {
    let [i, s, a] = t.inputs[n],
      c = null;
    ((s & Ha.SignalBased) !== 0 && (c = e[i][De]),
      c !== null && c.transformFn !== void 0
        ? (r = c.transformFn(r))
        : a !== null && (r = a.call(e, r)),
      t.setInput !== null ? t.setInput(e, c, r, n, i) : Ug(e, c, i, r));
  } finally {
    T(o);
  }
}
var kt = (function (t) {
    return ((t[(t.Important = 1)] = 'Important'), (t[(t.DashCase = 2)] = 'DashCase'), t);
  })(kt || {}),
  eC;
function Jd(t, e) {
  return eC(t, e);
}
var $O = typeof document < 'u' && typeof document?.documentElement?.getAnimations == 'function';
var Dd = new WeakMap(),
  hi = new WeakSet();
function tC(t, e) {
  let n = Dd.get(t);
  if (!n || n.length === 0) return;
  let r = e.parentNode,
    o = e.previousSibling;
  for (let i = n.length - 1; i >= 0; i--) {
    let s = n[i],
      a = s.parentNode;
    s === e
      ? (n.splice(i, 1),
        hi.add(s),
        s.dispatchEvent(new CustomEvent('animationend', { detail: { cancel: !0 } })))
      : ((o && s === o) || (a && r && a !== r)) &&
        (n.splice(i, 1),
        s.dispatchEvent(new CustomEvent('animationend', { detail: { cancel: !0 } })),
        s.parentNode?.removeChild(s));
  }
}
function nC(t, e) {
  let n = Dd.get(t);
  n ? n.includes(e) || n.push(e) : Dd.set(t, [e]);
}
var ur = new Set(),
  Xd = (function (t) {
    return (
      (t[(t.CHANGE_DETECTION = 0)] = 'CHANGE_DETECTION'),
      (t[(t.AFTER_NEXT_RENDER = 1)] = 'AFTER_NEXT_RENDER'),
      t
    );
  })(Xd || {}),
  In = new E(''),
  _g = new Set();
function gr(t) {
  _g.has(t) || (_g.add(t), performance?.mark?.('mark_feature_usage', { detail: { feature: t } }));
}
var Tm = (() => {
  class t {
    impl = null;
    execute() {
      this.impl?.execute();
    }
    static ɵprov = _({ token: t, providedIn: 'root', factory: () => new t() });
  }
  return t;
})();
var Mm = new E('', {
  factory: () => ({ queue: new Set(), isScheduled: !1, scheduler: null, injector: g(re) }),
});
function Am(t, e, n) {
  let r = t.get(Mm);
  if (Array.isArray(e)) for (let o of e) (r.queue.add(o), n?.detachedLeaveAnimationFns?.push(o));
  else (r.queue.add(e), n?.detachedLeaveAnimationFns?.push(e));
  r.scheduler && r.scheduler(t);
}
function rC(t, e) {
  let n = t.get(Mm);
  if (e.detachedLeaveAnimationFns) {
    for (let r of e.detachedLeaveAnimationFns) n.queue.delete(r);
    e.detachedLeaveAnimationFns = void 0;
  }
}
function oC(t, e) {
  for (let [n, r] of e) Am(t, r.animateFns);
}
function Eg(t, e, n, r) {
  let o = t?.[vn]?.enter;
  e !== null && o && o.has(n.index) && oC(r, o);
}
function Xr(t, e, n, r, o, i, s, a) {
  if (o != null) {
    let c,
      l = !1;
    Dt(o) ? (c = o) : Zt(o) && ((l = !0), (o = o[vt]));
    let u = at(o);
    (t === 0 && r !== null
      ? (Eg(a, r, i, n), s == null ? vm(e, r, u) : Ta(e, r, u, s || null, !0))
      : t === 1 && r !== null
        ? (Eg(a, r, i, n), Ta(e, r, u, s || null, !0), tC(i, u))
        : t === 2
          ? (a?.[vn]?.leave?.has(i.index) && nC(i, u),
            hi.delete(u),
            Cg(a, i, n, (d) => {
              if (hi.has(u)) {
                hi.delete(u);
                return;
              }
              ym(e, u, l, d);
            }))
          : t === 3 &&
            (hi.delete(u),
            Cg(a, i, n, () => {
              e.destroyNode(u);
            })),
      c != null && vC(e, t, n, c, i, r, s));
  }
}
function iC(t, e) {
  (Nm(t, e), (e[vt] = null), (e[st] = null));
}
function sC(t, e, n, r, o, i) {
  ((r[vt] = o), (r[st] = e), za(t, r, n, 1, o, i));
}
function Nm(t, e) {
  (e[yt].changeDetectionScheduler?.notify(9), za(t, e, e[ee], 2, null, null));
}
function aC(t) {
  let e = t[Qr];
  if (!e) return id(t[A], t);
  for (; e;) {
    let n = null;
    if (Zt(e)) n = e[Qr];
    else {
      let r = e[se];
      r && (n = r);
    }
    if (!n) {
      for (; e && !e[it] && e !== t;) (Zt(e) && id(e[A], e), (e = e[ve]));
      (e === null && (e = t), Zt(e) && id(e[A], e), (n = e && e[it]));
    }
    e = n;
  }
}
function ef(t, e) {
  let n = t[sr],
    r = n.indexOf(e);
  n.splice(r, 1);
}
function $a(t, e) {
  if (ar(e)) return;
  let n = e[ee];
  (n.destroyNode && za(t, e, n, 3, null, null), aC(e));
}
function id(t, e) {
  if (ar(e)) return;
  let n = T(null);
  try {
    ((e[R] &= -129),
      (e[R] |= 256),
      e[qe] && Lo(e[qe]),
      uC(t, e),
      lC(t, e),
      e[A].type === 1 && e[ee].destroy());
    let r = e[mn];
    if (r !== null && Dt(e[ve])) {
      r !== e[ve] && ef(r, e);
      let o = e[Nt];
      o !== null && o.detachView(t);
    }
    md(e);
  } finally {
    T(n);
  }
}
function Cg(t, e, n, r) {
  let o = t?.[vn];
  if (o == null || o.leave == null || !o.leave.has(e.index)) return r(!1);
  (t && ur.add(t[qt]),
    Am(
      n,
      () => {
        if (o.leave && o.leave.has(e.index)) {
          let s = o.leave.get(e.index),
            a = [];
          if (s) {
            for (let c = 0; c < s.animateFns.length; c++) {
              let l = s.animateFns[c],
                { promise: u } = l();
              a.push(u);
            }
            o.detachedLeaveAnimationFns = void 0;
          }
          ((o.running = Promise.allSettled(a)), cC(t, r));
        } else (t && ur.delete(t[qt]), r(!1));
      },
      o,
    ));
}
function cC(t, e) {
  let n = t[vn]?.running;
  if (n) {
    n.then(() => {
      ((t[vn].running = void 0), ur.delete(t[qt]), e(!0));
    });
    return;
  }
  e(!1);
}
function lC(t, e) {
  let n = t.cleanup,
    r = e[Yr];
  if (n !== null)
    for (let s = 0; s < n.length - 1; s += 2)
      if (typeof n[s] == 'string') {
        let a = n[s + 3];
        (a >= 0 ? r[a]() : r[-a].unsubscribe(), (s += 2));
      } else {
        let a = r[n[s + 1]];
        n[s].call(a);
      }
  r !== null && (e[Yr] = null);
  let o = e[Gt];
  if (o !== null) {
    e[Gt] = null;
    for (let s = 0; s < o.length; s++) {
      let a = o[s];
      a();
    }
  }
  let i = e[ii];
  if (i !== null) {
    e[ii] = null;
    for (let s of i) s.destroy();
  }
}
function uC(t, e) {
  let n;
  if (t != null && (n = t.destroyHooks) != null)
    for (let r = 0; r < n.length; r += 2) {
      let o = e[n[r]];
      if (!(o instanceof lr)) {
        let i = n[r + 1];
        if (Array.isArray(i))
          for (let s = 0; s < i.length; s += 2) {
            let a = o[i[s]],
              c = i[s + 1];
            Z(H.LifecycleHookStart, a, c);
            try {
              c.call(a);
            } finally {
              Z(H.LifecycleHookEnd, a, c);
            }
          }
        else {
          Z(H.LifecycleHookStart, o, i);
          try {
            i.call(o);
          } finally {
            Z(H.LifecycleHookEnd, o, i);
          }
        }
      }
    }
}
function dC(t, e, n) {
  return fC(t, e.parent, n);
}
function fC(t, e, n) {
  let r = e;
  for (; r !== null && r.type & 168;) ((e = r), (r = e.parent));
  if (r === null) return n[vt];
  if (Yt(r)) {
    let { encapsulation: o } = t.data[r.directiveStart + r.componentOffset];
    if (o === Ct.None || o === Ct.Emulated) return null;
  }
  return _t(r, n);
}
function hC(t, e, n) {
  return gC(t, e, n);
}
function pC(t, e, n) {
  return t.type & 40 ? _t(t, n) : null;
}
var gC = pC,
  bg;
function tf(t, e, n, r) {
  let o = dC(t, r, e),
    i = e[ee],
    s = r.parent || e[st],
    a = hC(s, r, e);
  if (o != null)
    if (Array.isArray(n)) for (let c = 0; c < n.length; c++) yg(i, o, n[c], a, !1);
    else yg(i, o, n, a, !1);
  bg !== void 0 && bg(i, r, e, n, o);
}
function pi(t, e) {
  if (e !== null) {
    let n = e.type;
    if (n & 3) return _t(e, t);
    if (n & 4) return _d(-1, t[e.index]);
    if (n & 8) {
      let r = e.child;
      if (r !== null) return pi(t, r);
      {
        let o = t[e.index];
        return Dt(o) ? _d(-1, o) : at(o);
      }
    } else {
      if (n & 128) return pi(t, e.next);
      if (n & 32) return Jd(e, t)() || at(t[e.index]);
      {
        let r = xm(t, e);
        if (r !== null) {
          if (Array.isArray(r)) return r[0];
          let o = dn(t[We]);
          return pi(o, r);
        } else return pi(t, e.next);
      }
    }
  }
  return null;
}
function xm(t, e) {
  if (e !== null) {
    let r = t[We][st],
      o = e.projection;
    return r.projection[o];
  }
  return null;
}
function _d(t, e) {
  let n = se + t + 1;
  if (n < e.length) {
    let r = e[n],
      o = r[A].firstChild;
    if (o !== null) return pi(r, o);
  }
  return e[yn];
}
function nf(t, e, n, r, o, i, s) {
  for (; n != null;) {
    let a = r[Wt];
    if (n.type === 128) {
      n = n.next;
      continue;
    }
    let c = r[n.index],
      l = n.type;
    if ((s && e === 0 && (c && no(at(c), r), (n.flags |= 2)), !Gd(n)))
      if (l & 8) (nf(t, e, n.child, r, o, i, !1), Xr(e, t, a, o, c, n, i, r));
      else if (l & 32) {
        let u = Jd(n, r),
          d;
        for (; (d = u());) Xr(e, t, a, o, d, n, i, r);
        Xr(e, t, a, o, c, n, i, r);
      } else l & 16 ? mC(t, e, r, n, o, i) : Xr(e, t, a, o, c, n, i, r);
    n = s ? n.projectionNext : n.next;
  }
}
function za(t, e, n, r, o, i) {
  nf(n, r, t.firstChild, e, o, i, !1);
}
function mC(t, e, n, r, o, i) {
  let s = n[We],
    c = s[st].projection[r.projection];
  if (Array.isArray(c))
    for (let l = 0; l < c.length; l++) {
      let u = c[l];
      Xr(e, t, n[Wt], o, u, r, i, n);
    }
  else {
    let l = c,
      u = s[ve];
    (nm(r) && (l.flags |= 128), nf(t, e, l, u, o, i, !0));
  }
}
function vC(t, e, n, r, o, i, s) {
  let a = r[yn],
    c = at(r);
  a !== c && Xr(e, t, n, i, a, o, s);
  for (let l = se; l < r.length; l++) {
    let u = r[l];
    za(u[A], u, t, e, i, a);
  }
}
function yC(t, e, n, r, o) {
  if (e) o ? t.addClass(n, r) : t.removeClass(n, r);
  else {
    let i = r.indexOf('-') === -1 ? void 0 : kt.DashCase;
    o == null
      ? t.removeStyle(n, r, i)
      : (typeof o == 'string' &&
          o.endsWith('!important') &&
          ((o = o.slice(0, -10)), (i |= kt.Important)),
        t.setStyle(n, r, o, i));
  }
}
function Rm(t, e, n, r, o) {
  let i = _n(),
    s = r & 2;
  try {
    (En(-1), s && e.length > Ee && Sm(t, e, Ee, !1));
    let a = s ? H.TemplateUpdateStart : H.TemplateCreateStart;
    (Z(a, o, n), n(r, o));
  } finally {
    En(i);
    let a = s ? H.TemplateUpdateEnd : H.TemplateCreateEnd;
    Z(a, o, n);
  }
}
function rf(t, e, n) {
  (wC(t, e, n), (n.flags & 64) === 64 && IC(t, e, n));
}
function Ga(t, e, n = _t) {
  let r = e.localNames;
  if (r !== null) {
    let o = e.index + 1;
    for (let i = 0; i < r.length; i += 2) {
      let s = r[i + 1],
        a = s === -1 ? n(e, t) : t[s];
      t[o++] = a;
    }
  }
}
function DC(t, e, n, r) {
  let i = r.get(um, lm) || n === Ct.ShadowDom || n === Ct.ExperimentalIsolatedShadowDom,
    s = t.selectRootElement(e, i);
  if (s.tagName.toLowerCase() === 'script') throw new D(905, !1);
  return (_C(s), s);
}
function _C(t) {
  EC(t);
}
var EC = () => null;
function CC(t) {
  return t === 'class'
    ? 'className'
    : t === 'for'
      ? 'htmlFor'
      : t === 'formaction'
        ? 'formAction'
        : t === 'innerHtml'
          ? 'innerHTML'
          : t === 'readonly'
            ? 'readOnly'
            : t === 'tabindex'
              ? 'tabIndex'
              : t;
}
function km(t, e, n, r, o, i) {
  let s = e[A];
  if (of(t, s, e, n, r)) {
    Yt(t) && bC(e, t.index);
    return;
  }
  (t.type & 3 && (n = CC(n)), Om(t, e, n, r, o, i));
}
function Om(t, e, n, r, o, i) {
  if (t.type & 3) {
    let s = _t(t, e);
    ((r = i != null ? i(r, t.value || '', n) : r), o.setProperty(s, n, r));
  } else t.type & 12;
}
function bC(t, e) {
  let n = ct(e, t);
  n[R] & 16 || (n[R] |= 64);
}
function wC(t, e, n) {
  let r = n.directiveStart,
    o = n.directiveEnd;
  (Yt(n) && XE(e, n, t.data[r + n.componentOffset]), t.firstCreatePass || wa(n, e));
  let i = n.initialInputs;
  for (let s = r; s < o; s++) {
    let a = t.data[s],
      c = mi(e, t, s, n);
    if ((no(c, e), i !== null && AC(e, s - r, c, a, n, i), xt(a))) {
      let l = ct(n.index, e);
      l[de] = mi(e, t, s, n);
    }
  }
}
function IC(t, e, n) {
  let r = n.directiveStart,
    o = n.directiveEnd,
    i = n.index,
    s = Kp();
  try {
    En(i);
    for (let a = r; a < o; a++) {
      let c = t.data[a],
        l = e[a];
      (aa(a), (c.hostBindings !== null || c.hostVars !== 0 || c.hostAttrs !== null) && SC(c, l));
    }
  } finally {
    (En(-1), aa(s));
  }
}
function SC(t, e) {
  t.hostBindings !== null && t.hostBindings(1, e);
}
function Fm(t, e) {
  let n = t.directiveRegistry,
    r = null;
  if (n)
    for (let o = 0; o < n.length; o++) {
      let i = n[o];
      GE(e, i.selectors, !1) && ((r ??= []), xt(i) ? r.unshift(i) : r.push(i));
    }
  return r;
}
function TC(t, e, n, r, o, i) {
  let s = _t(t, e);
  MC(e[ee], s, i, t.value, n, r, o);
}
function MC(t, e, n, r, o, i, s) {
  if (i == null) t.removeAttribute(e, o, n);
  else {
    let a = s == null ? Js(i) : s(i, r || '', o);
    t.setAttribute(e, o, a, n);
  }
}
function AC(t, e, n, r, o, i) {
  let s = i[e];
  if (s !== null)
    for (let a = 0; a < s.length; a += 2) {
      let c = s[a],
        l = s[a + 1];
      yd(r, n, c, l);
    }
}
function Pm(t, e, n, r, o) {
  let i = Ee + n,
    s = e[A],
    a = o(s, e, t, r, n);
  ((e[i] = a), Jr(t, !0));
  let c = t.type === 2;
  return (
    c ? (Dm(e[ee], a, t), (Hp() === 0 || ai(t)) && no(a, e), $p()) : no(a, e),
    da() && (!c || !Gd(t)) && tf(s, e, a, t),
    t
  );
}
function Lm(t) {
  let e = t;
  return (Hu() ? Wp() : ((e = e.parent), Jr(e, !1)), e);
}
function NC(t, e) {
  let n = t[Wt];
  if (!n) return;
  let r;
  try {
    r = n.get(Qe, null);
  } catch {
    r = null;
  }
  r?.(e);
}
function of(t, e, n, r, o) {
  let i = t.inputs?.[r],
    s = t.hostDirectiveInputs?.[r],
    a = !1;
  if (s)
    for (let c = 0; c < s.length; c += 2) {
      let l = s[c],
        u = s[c + 1],
        d = e.data[l];
      (yd(d, n[l], u, o), (a = !0));
    }
  if (i)
    for (let c of i) {
      let l = n[c],
        u = e.data[c];
      (yd(u, l, r, o), (a = !0));
    }
  return a;
}
function xC(t, e) {
  let n = ct(e, t),
    r = n[A];
  RC(r, n);
  let o = n[vt];
  (o !== null && n[Zr] === null && (n[Zr] = dm(o, n[Wt])), Z(H.ComponentStart));
  try {
    sf(r, n, n[de]);
  } finally {
    Z(H.ComponentEnd, n[de]);
  }
}
function RC(t, e) {
  for (let n = e.length; n < t.blueprint.length; n++) e.push(t.blueprint[n]);
}
function sf(t, e, n) {
  la(e);
  try {
    let r = t.viewQuery;
    r !== null && vd(1, r, n);
    let o = t.template;
    (o !== null && Rm(t, e, o, 1, n),
      t.firstCreatePass && (t.firstCreatePass = !1),
      e[Nt]?.finishViewCreation(t),
      t.staticContentQueries && fm(t, e),
      t.staticViewQueries && vd(2, t.viewQuery, n));
    let i = t.components;
    i !== null && kC(e, i);
  } catch (r) {
    throw (t.firstCreatePass && ((t.incompleteFirstPass = !0), (t.firstCreatePass = !1)), r);
  } finally {
    ((e[R] &= -5), ua());
  }
}
function kC(t, e) {
  for (let n = 0; n < e.length; n++) xC(t, e[n]);
}
function Wa(t, e, n, r) {
  let o = T(null);
  try {
    let i = e.tView,
      a = t[R] & 4096 ? 4096 : 16,
      c = Qd(
        t,
        i,
        n,
        a,
        null,
        e,
        null,
        null,
        r?.injector ?? null,
        r?.embeddedViewInjector ?? null,
        r?.dehydratedView ?? null,
      ),
      l = t[e.index];
    c[mn] = l;
    let u = t[Nt];
    return (u !== null && (c[Nt] = u.createEmbeddedView(i)), sf(i, c, n), c);
  } finally {
    T(o);
  }
}
function vi(t, e) {
  return !e || e.firstChild === null || nm(t);
}
function yi(t, e, n, r, o = !1) {
  for (; n !== null;) {
    if (n.type === 128) {
      n = o ? n.projectionNext : n.next;
      continue;
    }
    let i = e[n.index];
    (i !== null && r.push(at(i)), Dt(i) && jm(i, r));
    let s = n.type;
    if (s & 8) yi(t, e, n.child, r);
    else if (s & 32) {
      let a = Jd(n, e),
        c;
      for (; (c = a());) r.push(c);
    } else if (s & 16) {
      let a = xm(e, n);
      if (Array.isArray(a)) r.push(...a);
      else {
        let c = dn(e[We]);
        yi(c[A], c, a, r, !0);
      }
    }
    n = o ? n.projectionNext : n.next;
  }
  return r;
}
function jm(t, e) {
  for (let n = se; n < t.length; n++) {
    let r = t[n],
      o = r[A].firstChild;
    o !== null && yi(r[A], r, o, e);
  }
  t[yn] !== t[vt] && e.push(t[yn]);
}
function Vm(t) {
  if (t[ra] !== null) {
    for (let e of t[ra]) e.impl.addSequence(e);
    t[ra].length = 0;
  }
}
var Um = [];
function OC(t) {
  return t[qe] ?? FC(t);
}
function FC(t) {
  let e = Um.pop() ?? Object.create(LC);
  return ((e.lView = t), e);
}
function PC(t) {
  t.lView[qe] !== t && ((t.lView = null), Um.push(t));
}
var LC = O(m({}, Un), {
  consumerIsAlwaysLive: !0,
  kind: 'template',
  consumerMarkedDirty: (t) => {
    li(t.lView);
  },
  consumerOnSignalRead() {
    this.lView[qe] = this;
  },
});
function jC(t) {
  let e = t[qe] ?? Object.create(VC);
  return ((e.lView = t), e);
}
var VC = O(m({}, Un), {
  consumerIsAlwaysLive: !0,
  kind: 'template',
  consumerMarkedDirty: (t) => {
    let e = dn(t.lView);
    for (; e && !Bm(e[A]);) e = dn(e);
    e && ku(e);
  },
  consumerOnSignalRead() {
    this.lView[qe] = this;
  },
});
function Bm(t) {
  return t.type !== 2;
}
function Hm(t) {
  if (t[ii] === null) return;
  let e = !0;
  for (; e;) {
    let n = !1;
    for (let r of t[ii])
      r.dirty &&
        ((n = !0),
        r.zone === null || Zone.current === r.zone ? r.run() : r.zone.run(() => r.run()));
    e = n && !!(t[R] & 8192);
  }
}
var UC = 100;
function $m(t, e = 0) {
  let r = t[yt].rendererFactory,
    o = !1;
  o || r.begin?.();
  try {
    BC(t, e);
  } finally {
    o || r.end?.();
  }
}
function BC(t, e) {
  let n = $u();
  try {
    (zu(!0), Ed(t, e));
    let r = 0;
    for (; ci(t);) {
      if (r === UC) throw new D(103, !1);
      (r++, Ed(t, 1));
    }
  } finally {
    zu(n);
  }
}
function HC(t, e, n, r) {
  if (ar(e)) return;
  let o = e[R],
    i = !1,
    s = !1;
  la(e);
  let a = !0,
    c = null,
    l = null;
  i ||
    (Bm(t)
      ? ((l = OC(e)), (c = $n(l)))
      : ms() === null
        ? ((a = !1), (l = jC(e)), (c = $n(l)))
        : e[qe] && (Lo(e[qe]), (e[qe] = null)));
  try {
    (Ru(e), qp(t.bindingStartIndex), n !== null && Rm(t, e, n, 2, r));
    let u = (o & 3) === 3;
    if (!i)
      if (u) {
        let h = t.preOrderCheckHooks;
        h !== null && ma(e, h, null);
      } else {
        let h = t.preOrderHooks;
        (h !== null && va(e, h, 0, null), rd(e, 0));
      }
    if ((s || $C(e), Hm(e), zm(e, 0), t.contentQueries !== null && fm(t, e), !i))
      if (u) {
        let h = t.contentCheckHooks;
        h !== null && ma(e, h);
      } else {
        let h = t.contentHooks;
        (h !== null && va(e, h, 1), rd(e, 1));
      }
    GC(t, e);
    let d = t.components;
    d !== null && Wm(e, d, 0);
    let f = t.viewQuery;
    if ((f !== null && vd(2, f, r), !i))
      if (u) {
        let h = t.viewCheckHooks;
        h !== null && ma(e, h);
      } else {
        let h = t.viewHooks;
        (h !== null && va(e, h, 2), rd(e, 2));
      }
    if ((t.firstUpdatePass === !0 && (t.firstUpdatePass = !1), e[na])) {
      for (let h of e[na]) h();
      e[na] = null;
    }
    i || (Vm(e), (e[R] &= -73));
  } catch (u) {
    throw (i || li(e), u);
  } finally {
    (l !== null && (Pr(l, c), a && PC(l)), ua());
  }
}
function zm(t, e) {
  for (let n = om(t); n !== null; n = im(n))
    for (let r = se; r < n.length; r++) {
      let o = n[r];
      Gm(o, e);
    }
}
function $C(t) {
  for (let e = om(t); e !== null; e = im(e)) {
    if (!(e[R] & 2)) continue;
    let n = e[sr];
    for (let r = 0; r < n.length; r++) {
      let o = n[r];
      ku(o);
    }
  }
}
function zC(t, e, n) {
  Z(H.ComponentStart);
  let r = ct(e, t);
  try {
    Gm(r, n);
  } finally {
    Z(H.ComponentEnd, r[de]);
  }
}
function Gm(t, e) {
  ia(t) && Ed(t, e);
}
function Ed(t, e) {
  let r = t[A],
    o = t[R],
    i = t[qe],
    s = !!(e === 0 && o & 16);
  if (
    ((s ||= !!(o & 64 && e === 0)),
    (s ||= !!(o & 1024)),
    (s ||= !!(i?.dirty && vs(i))),
    (s ||= !1),
    i && (i.dirty = !1),
    (t[R] &= -9217),
    s)
  )
    HC(r, t, r.template, t[de]);
  else if (o & 8192) {
    let a = T(null);
    try {
      (Hm(t), zm(t, 1));
      let c = r.components;
      (c !== null && Wm(t, c, 1), Vm(t));
    } finally {
      T(a);
    }
  }
}
function Wm(t, e, n) {
  for (let r = 0; r < e.length; r++) zC(t, e[r], n);
}
function GC(t, e) {
  let n = t.hostBindingOpCodes;
  if (n !== null)
    try {
      for (let r = 0; r < n.length; r++) {
        let o = n[r];
        if (o < 0) En(~o);
        else {
          let i = o,
            s = n[++r],
            a = n[++r];
          Qp(s, i);
          let c = e[i];
          Z(H.HostBindingsUpdateStart, c);
          try {
            a(2, c);
          } finally {
            Z(H.HostBindingsUpdateEnd, c);
          }
        }
      }
    } finally {
      En(-1);
    }
}
function af(t, e) {
  let n = $u() ? 64 : 1088;
  for (t[yt].changeDetectionScheduler?.notify(e); t;) {
    t[R] |= n;
    let r = dn(t);
    if (Kr(t) && !r) return t;
    t = r;
  }
  return null;
}
function qm(t, e, n, r) {
  return [t, !0, 0, e, null, r, null, n, null, null];
}
function Zm(t, e) {
  let n = se + e;
  if (n < t.length) return t[n];
}
function qa(t, e, n, r = !0) {
  let o = e[A];
  if ((WC(o, e, t, n), r)) {
    let s = _d(n, t),
      a = e[ee],
      c = a.parentNode(t[yn]);
    c !== null && sC(o, t[st], a, e, c, s);
  }
  let i = e[Zr];
  i !== null && i.firstChild !== null && (i.firstChild = null);
}
function Ym(t, e) {
  let n = Di(t, e);
  return (n !== void 0 && $a(n[A], n), n);
}
function Di(t, e) {
  if (t.length <= se) return;
  let n = se + e,
    r = t[n];
  if (r) {
    let o = r[mn];
    (o !== null && o !== t && ef(o, r), e > 0 && (t[n - 1][it] = r[it]));
    let i = ni(t, se + e);
    iC(r[A], r);
    let s = i[Nt];
    (s !== null && s.detachView(i[A]), (r[ve] = null), (r[it] = null), (r[R] &= -129));
  }
  return r;
}
function WC(t, e, n, r) {
  let o = se + r,
    i = n.length;
  (r > 0 && (n[o - 1][it] = e),
    r < i - se ? ((e[it] = n[o]), _u(n, se + r, e)) : (n.push(e), (e[it] = null)),
    (e[ve] = n));
  let s = e[mn];
  s !== null && n !== s && Qm(s, e);
  let a = e[Nt];
  (a !== null && a.insertView(t), sa(e), (e[R] |= 128));
}
function Qm(t, e) {
  let n = t[sr],
    r = e[ve];
  if (Zt(r)) t[R] |= 2;
  else {
    let o = r[ve][We];
    e[We] !== o && (t[R] |= 2);
  }
  n === null ? (t[sr] = [e]) : n.push(e);
}
var Cn = class {
  _lView;
  _cdRefInjectingView;
  _appRef = null;
  _attachedToViewContainer = !1;
  exhaustive;
  get rootNodes() {
    let e = this._lView,
      n = e[A];
    return yi(n, e, n.firstChild, []);
  }
  constructor(e, n) {
    ((this._lView = e), (this._cdRefInjectingView = n));
  }
  get context() {
    return this._lView[de];
  }
  set context(e) {
    this._lView[de] = e;
  }
  get destroyed() {
    return ar(this._lView);
  }
  destroy() {
    if (this._appRef) this._appRef.detachView(this);
    else if (this._attachedToViewContainer) {
      let e = this._lView[ve];
      if (Dt(e)) {
        let n = e[si],
          r = n ? n.indexOf(this) : -1;
        r > -1 && (Di(e, r), ni(n, r));
      }
      this._attachedToViewContainer = !1;
    }
    $a(this._lView[A], this._lView);
  }
  onDestroy(e) {
    Ou(this._lView, e);
  }
  markForCheck() {
    af(this._cdRefInjectingView || this._lView, 4);
  }
  detach() {
    this._lView[R] &= -129;
  }
  reattach() {
    (sa(this._lView), (this._lView[R] |= 128));
  }
  detectChanges() {
    ((this._lView[R] |= 1024), $m(this._lView));
  }
  checkNoChanges() {}
  attachToViewContainerRef() {
    if (this._appRef) throw new D(902, !1);
    this._attachedToViewContainer = !0;
  }
  detachFromAppRef() {
    this._appRef = null;
    let e = Kr(this._lView),
      n = this._lView[mn];
    (n !== null && !e && ef(n, this._lView), Nm(this._lView[A], this._lView));
  }
  attachToAppRef(e) {
    if (this._attachedToViewContainer) throw new D(902, !1);
    this._appRef = e;
    let n = Kr(this._lView),
      r = this._lView[mn];
    (r !== null && !n && Qm(r, this._lView), sa(this._lView));
  }
};
var bn = (() => {
  class t {
    _declarationLView;
    _declarationTContainer;
    elementRef;
    static __NG_ELEMENT_ID__ = qC;
    constructor(n, r, o) {
      ((this._declarationLView = n), (this._declarationTContainer = r), (this.elementRef = o));
    }
    get ssrId() {
      return this._declarationTContainer.tView?.ssrId || null;
    }
    createEmbeddedView(n, r) {
      return this.createEmbeddedViewImpl(n, r);
    }
    createEmbeddedViewImpl(n, r, o) {
      let i = Wa(this._declarationLView, this._declarationTContainer, n, {
        embeddedViewInjector: r,
        dehydratedView: o,
      });
      return new Cn(i);
    }
  }
  return t;
})();
function qC() {
  return cf(xe(), L());
}
function cf(t, e) {
  return t.type & 4 ? new bn(e, t, io(t, e)) : null;
}
function Ti(t, e, n, r, o) {
  let i = t.data[e];
  if (i === null) ((i = ZC(t, e, n, r, o)), Yp() && (i.flags |= 32));
  else if (i.type & 64) {
    ((i.type = n), (i.value = r), (i.attrs = o));
    let s = Gp();
    i.injectorIndex = s === null ? -1 : s.injectorIndex;
  }
  return (Jr(i, !0), i);
}
function ZC(t, e, n, r, o) {
  let i = Bu(),
    s = Hu(),
    a = s ? i : i && i.parent,
    c = (t.data[e] = QC(t, a, n, e, r, o));
  return (YC(t, c, i, s), c);
}
function YC(t, e, n, r) {
  (t.firstChild === null && (t.firstChild = e),
    n !== null &&
      (r
        ? n.child == null && e.parent !== null && (n.child = e)
        : n.next === null && ((n.next = e), (e.prev = n))));
}
function QC(t, e, n, r, o, i) {
  let s = e ? e.injectorIndex : -1,
    a = 0;
  return (
    zp() && (a |= 128),
    {
      type: n,
      index: r,
      insertBeforeIndex: null,
      injectorIndex: s,
      directiveStart: -1,
      directiveEnd: -1,
      directiveStylingLast: -1,
      componentOffset: -1,
      controlDirectiveIndex: -1,
      customControlIndex: -1,
      propertyBindings: null,
      flags: a,
      providerIndexes: 0,
      value: o,
      namespace: Yu(),
      attrs: i,
      mergedAttrs: null,
      localNames: null,
      initialInputs: null,
      inputs: null,
      hostDirectiveInputs: null,
      outputs: null,
      hostDirectiveOutputs: null,
      directiveToIndex: null,
      tView: null,
      next: null,
      prev: null,
      projectionNext: null,
      child: null,
      parent: e,
      projection: null,
      styles: null,
      stylesWithoutHost: null,
      residualStyles: void 0,
      classes: null,
      classesWithoutHost: null,
      residualClasses: void 0,
      classBindings: 0,
      styleBindings: 0,
    }
  );
}
function KC(t) {
  let e = t[Mu] ?? [],
    r = t[ve][ee],
    o = [];
  for (let i of e) i.data[cm] !== void 0 ? o.push(i) : JC(i, r);
  t[Mu] = o;
}
function JC(t, e) {
  let n = 0,
    r = t.firstChild;
  if (r) {
    let o = t.data[am];
    for (; n < o;) {
      let i = r.nextSibling;
      (ym(e, r, !1), (r = i), n++);
    }
  }
}
var XC = () => null,
  eb = () => null;
function Cd(t, e) {
  return XC(t, e);
}
function Km(t, e, n) {
  return eb(t, e, n);
}
var Jm = class {},
  Za = class {},
  bd = class {
    resolveComponentFactory(e) {
      throw new D(917, !1);
    }
  },
  Mi = class {
    static NULL = new bd();
  },
  dr = class {},
  mr = (() => {
    class t {
      destroyNode = null;
      static __NG_ELEMENT_ID__ = () => tb();
    }
    return t;
  })();
function tb() {
  let t = L(),
    e = xe(),
    n = ct(e.index, t);
  return (Zt(n) ? n : t)[ee];
}
var Xm = (() => {
  class t {
    static ɵprov = _({ token: t, providedIn: 'root', factory: () => null });
  }
  return t;
})();
var Da = {},
  wd = class {
    injector;
    parentInjector;
    constructor(e, n) {
      ((this.injector = e), (this.parentInjector = n));
    }
    get(e, n, r) {
      let o = this.injector.get(e, Da, r);
      return o !== Da || n === Da ? o : this.parentInjector.get(e, n, r);
    }
  };
function Ma(t, e, n) {
  let r = n ? t.styles : null,
    o = n ? t.classes : null,
    i = 0;
  if (e !== null)
    for (let s = 0; s < e.length; s++) {
      let a = e[s];
      if (typeof a == 'number') i = a;
      else if (i == 1) o = uu(o, a);
      else if (i == 2) {
        let c = a,
          l = e[++s];
        r = uu(r, c + ': ' + l + ';');
      }
    }
  (n ? (t.styles = r) : (t.stylesWithoutHost = r),
    n ? (t.classes = o) : (t.classesWithoutHost = o));
}
function j(t, e = 0) {
  let n = L();
  if (n === null) return M(t, e);
  let r = xe();
  return Xg(r, n, Me(t), e);
}
function ev(t, e, n, r, o) {
  let i = r === null ? null : { '': -1 },
    s = o(t, n);
  if (s !== null) {
    let a = s,
      c = null,
      l = null;
    for (let u of s)
      if (u.resolveHostDirectives !== null) {
        [a, c, l] = u.resolveHostDirectives(s);
        break;
      }
    ob(t, e, n, a, i, c, l);
  }
  i !== null && r !== null && nb(n, r, i);
}
function nb(t, e, n) {
  let r = (t.localNames = []);
  for (let o = 0; o < e.length; o += 2) {
    let i = n[e[o + 1]];
    if (i == null) throw new D(-301, !1);
    r.push(e[o], i);
  }
}
function rb(t, e, n) {
  ((e.componentOffset = n), (t.components ??= []).push(e.index));
}
function ob(t, e, n, r, o, i, s) {
  let a = r.length,
    c = null;
  for (let f = 0; f < a; f++) {
    let h = r[f];
    (c === null && xt(h) && ((c = h), rb(t, n, f)), pd(wa(n, e), t, h.type));
  }
  (ub(n, t.data.length, a), c?.viewProvidersResolver && c.viewProvidersResolver(c));
  for (let f = 0; f < a; f++) {
    let h = r[f];
    h.providersResolver && h.providersResolver(h);
  }
  let l = !1,
    u = !1,
    d = Im(t, e, a, null);
  a > 0 && (n.directiveToIndex = new Map());
  for (let f = 0; f < a; f++) {
    let h = r[f];
    if (
      ((n.mergedAttrs = to(n.mergedAttrs, h.hostAttrs)),
      sb(t, n, e, d, h),
      lb(d, h, o),
      s !== null && s.has(h))
    ) {
      let [w, C] = s.get(h);
      n.directiveToIndex.set(h.type, [d, w + n.directiveStart, C + n.directiveStart]);
    } else (i === null || !i.has(h)) && n.directiveToIndex.set(h.type, d);
    (h.contentQueries !== null && (n.flags |= 4),
      (h.hostBindings !== null || h.hostAttrs !== null || h.hostVars !== 0) && (n.flags |= 64));
    let v = h.type.prototype;
    (!l &&
      (v.ngOnChanges || v.ngOnInit || v.ngDoCheck) &&
      ((t.preOrderHooks ??= []).push(n.index), (l = !0)),
      !u &&
        (v.ngOnChanges || v.ngDoCheck) &&
        ((t.preOrderCheckHooks ??= []).push(n.index), (u = !0)),
      d++);
  }
  ib(t, n, i);
}
function ib(t, e, n) {
  for (let r = e.directiveStart; r < e.directiveEnd; r++) {
    let o = t.data[r];
    if (n === null || !n.has(o)) (wg(0, e, o, r), wg(1, e, o, r), Sg(e, r, !1));
    else {
      let i = n.get(o);
      (Ig(0, e, i, r), Ig(1, e, i, r), Sg(e, r, !0));
    }
  }
}
function wg(t, e, n, r) {
  let o = t === 0 ? n.inputs : n.outputs;
  for (let i in o)
    if (o.hasOwnProperty(i)) {
      let s;
      (t === 0 ? (s = e.inputs ??= {}) : (s = e.outputs ??= {}),
        (s[i] ??= []),
        s[i].push(r),
        tv(e, i));
    }
}
function Ig(t, e, n, r) {
  let o = t === 0 ? n.inputs : n.outputs;
  for (let i in o)
    if (o.hasOwnProperty(i)) {
      let s = o[i],
        a;
      (t === 0 ? (a = e.hostDirectiveInputs ??= {}) : (a = e.hostDirectiveOutputs ??= {}),
        (a[s] ??= []),
        a[s].push(r, i),
        tv(e, s));
    }
}
function tv(t, e) {
  e === 'class' ? (t.flags |= 8) : e === 'style' && (t.flags |= 16);
}
function Sg(t, e, n) {
  let { attrs: r, inputs: o, hostDirectiveInputs: i } = t;
  if (r === null || (!n && o === null) || (n && i === null) || Zd(t)) {
    ((t.initialInputs ??= []), t.initialInputs.push(null));
    return;
  }
  let s = null,
    a = 0;
  for (; a < r.length;) {
    let c = r[a];
    if (c === 0) {
      a += 4;
      continue;
    } else if (c === 5) {
      a += 2;
      continue;
    } else if (typeof c == 'number') break;
    if (!n && o.hasOwnProperty(c)) {
      let l = o[c];
      for (let u of l)
        if (u === e) {
          ((s ??= []), s.push(c, r[a + 1]));
          break;
        }
    } else if (n && i.hasOwnProperty(c)) {
      let l = i[c];
      for (let u = 0; u < l.length; u += 2)
        if (l[u] === e) {
          ((s ??= []), s.push(l[u + 1], r[a + 1]));
          break;
        }
    }
    a += 2;
  }
  ((t.initialInputs ??= []), t.initialInputs.push(s));
}
function sb(t, e, n, r, o) {
  t.data[r] = o;
  let i = o.factory || (o.factory = Kn(o.type, !0)),
    s = new lr(i, xt(o), j, null);
  ((t.blueprint[r] = s), (n[r] = s), ab(t, e, r, Im(t, n, o.hostVars, bt), o));
}
function ab(t, e, n, r, o) {
  let i = o.hostBindings;
  if (i) {
    let s = t.hostBindingOpCodes;
    s === null && (s = t.hostBindingOpCodes = []);
    let a = ~e.index;
    (cb(s) != a && s.push(a), s.push(n, r, i));
  }
}
function cb(t) {
  let e = t.length;
  for (; e > 0;) {
    let n = t[--e];
    if (typeof n == 'number' && n < 0) return n;
  }
  return 0;
}
function lb(t, e, n) {
  if (n) {
    if (e.exportAs) for (let r = 0; r < e.exportAs.length; r++) n[e.exportAs[r]] = t;
    xt(e) && (n[''] = t);
  }
}
function ub(t, e, n) {
  ((t.flags |= 1), (t.directiveStart = e), (t.directiveEnd = e + n), (t.providerIndexes = e));
}
function nv(t, e, n, r, o, i, s, a) {
  let c = e[A],
    l = c.consts,
    u = lt(l, s),
    d = Ti(c, t, n, r, u);
  return (
    i && ev(c, e, d, lt(l, a), o),
    (d.mergedAttrs = to(d.mergedAttrs, d.attrs)),
    d.attrs !== null && Ma(d, d.attrs, !1),
    d.mergedAttrs !== null && Ma(d, d.mergedAttrs, !0),
    c.queries !== null && c.queries.elementStart(c, d),
    d
  );
}
function rv(t, e) {
  (zg(t, e), Au(e) && t.queries.elementEnd(e));
}
function db(t, e, n, r, o, i) {
  let s = e.consts,
    a = lt(s, o),
    c = Ti(e, t, n, r, a);
  if (((c.mergedAttrs = to(c.mergedAttrs, c.attrs)), i != null)) {
    let l = lt(s, i);
    c.localNames = [];
    for (let u = 0; u < l.length; u += 2) c.localNames.push(l[u], -1);
  }
  return (
    c.attrs !== null && Ma(c, c.attrs, !1),
    c.mergedAttrs !== null && Ma(c, c.mergedAttrs, !0),
    e.queries !== null && e.queries.elementStart(e, c),
    c
  );
}
function lf(t) {
  return iv(t) ? Array.isArray(t) || (!(t instanceof Map) && Symbol.iterator in t) : !1;
}
function ov(t, e) {
  if (Array.isArray(t)) for (let n = 0; n < t.length; n++) e(t[n]);
  else {
    let n = t[Symbol.iterator](),
      r;
    for (; !(r = n.next()).done;) e(r.value);
  }
}
function iv(t) {
  return t !== null && (typeof t == 'function' || typeof t == 'object');
}
function sv(t, e, n) {
  return (t[e] = n);
}
function fb(t, e) {
  return t[e];
}
function Jt(t, e, n) {
  if (n === bt) return !1;
  let r = t[e];
  return Object.is(r, n) ? !1 : ((t[e] = n), !0);
}
function _a(t, e, n) {
  return function r(o) {
    let i = r.__ngNativeEl__;
    i !== void 0 && ME(o, i);
    let s = Yt(t) ? ct(t.index, e) : e;
    af(s, 5);
    let a = e[de],
      c = Tg(e, a, n, o),
      l = r.__ngNextListenerFn__;
    for (; l;) ((c = Tg(e, a, l, o) && c), (l = l.__ngNextListenerFn__));
    return c;
  };
}
function Tg(t, e, n, r) {
  let o = T(null);
  try {
    return (Z(H.OutputStart, e, n), n(r) !== !1);
  } catch (i) {
    return (NC(t, i), !1);
  } finally {
    (Z(H.OutputEnd, e, n), T(o));
  }
}
function av(t, e, n, r, o, i, s, a) {
  let c = ai(t),
    l = !1,
    u = null;
  if ((!r && c && (u = pb(e, n, i, t.index)), u !== null)) {
    let d = u.__ngLastListenerFn__ || u;
    ((d.__ngNextListenerFn__ = s), (u.__ngLastListenerFn__ = s), (l = !0));
  } else {
    let d = _t(t, n),
      f = r ? r(d) : d;
    (NE(n, f, i, a), r || (a.__ngNativeEl__ = d));
    let h = o.listen(f, i, a);
    if (!hb(i)) {
      let v = r ? (w) => r(at(w[t.index])) : t.index;
      cv(v, e, n, i, a, h, !1);
    }
  }
  return l;
}
function hb(t) {
  return t.startsWith('animation') || t.startsWith('transition');
}
function pb(t, e, n, r) {
  let o = t.cleanup;
  if (o != null)
    for (let i = 0; i < o.length - 1; i += 2) {
      let s = o[i];
      if (s === n && o[i + 1] === r) {
        let a = e[Yr],
          c = o[i + 2];
        return a && a.length > c ? a[c] : null;
      }
      typeof s == 'string' && (i += 2);
    }
  return null;
}
function cv(t, e, n, r, o, i, s) {
  let a = e.firstCreatePass ? Pu(e) : null,
    c = Fu(n),
    l = c.length;
  (c.push(o, i), a && a.push(r, t, l, (l + 1) * (s ? -1 : 1)));
}
function Mg(t, e, n, r, o, i) {
  let s = e[n],
    a = e[A],
    l = a.data[n].outputs[r],
    d = s[l].subscribe(i);
  cv(t.index, a, e, o, i, d, !0);
}
var Id = Symbol('BINDING');
function lv(t) {
  return t.debugInfo?.className || t.type.name || null;
}
var Aa = class extends Mi {
  ngModule;
  constructor(e) {
    (super(), (this.ngModule = e));
  }
  resolveComponentFactory(e) {
    let n = hn(e);
    return new ro(n, this.ngModule);
  }
};
function gb(t) {
  return Object.keys(t).map((e) => {
    let [n, r, o] = t[e],
      i = { propName: n, templateName: e, isSignal: (r & Ha.SignalBased) !== 0 };
    return (o && (i.transform = o), i);
  });
}
function mb(t) {
  return Object.keys(t).map((e) => ({ propName: t[e], templateName: e }));
}
function vb(t, e, n) {
  let r = e instanceof re ? e : e?.injector;
  return (
    r && t.getStandaloneInjector !== null && (r = t.getStandaloneInjector(r) || r),
    r ? new wd(n, r) : n
  );
}
function yb(t) {
  let e = t.get(dr, null);
  if (e === null) throw new D(407, !1);
  let n = t.get(Xm, null),
    r = t.get(er, null),
    o = t.get(In, null, { optional: !0 });
  return {
    rendererFactory: e,
    sanitizer: n,
    changeDetectionScheduler: r,
    ngReflect: !1,
    tracingService: o,
  };
}
function Db(t, e) {
  let n = uv(t);
  return mm(e, n, n === 'svg' ? Nu : n === 'math' ? Pp : null);
}
function uv(t) {
  return (t.selectors[0][0] || 'div').toLowerCase();
}
var ro = class extends Za {
  componentDef;
  ngModule;
  selector;
  componentType;
  ngContentSelectors;
  isBoundToModule;
  cachedInputs = null;
  cachedOutputs = null;
  get inputs() {
    return ((this.cachedInputs ??= gb(this.componentDef.inputs)), this.cachedInputs);
  }
  get outputs() {
    return ((this.cachedOutputs ??= mb(this.componentDef.outputs)), this.cachedOutputs);
  }
  constructor(e, n) {
    (super(),
      (this.componentDef = e),
      (this.ngModule = n),
      (this.componentType = e.type),
      (this.selector = YE(e.selectors)),
      (this.ngContentSelectors = e.ngContentSelectors ?? []),
      (this.isBoundToModule = !!n));
  }
  create(e, n, r, o, i, s) {
    Z(H.DynamicComponentStart);
    let a = T(null);
    try {
      let c = this.componentDef,
        l = vb(c, o || this.ngModule, e),
        u = yb(l),
        d = u.tracingService;
      return d && d.componentCreate
        ? d.componentCreate(lv(c), () => this.createComponentRef(u, l, n, r, i, s))
        : this.createComponentRef(u, l, n, r, i, s);
    } finally {
      T(a);
    }
  }
  createComponentRef(e, n, r, o, i, s) {
    let a = this.componentDef,
      c = _b(o, a, s, i),
      l = e.rendererFactory.createRenderer(null, a),
      u = o ? DC(l, o, a.encapsulation, n) : Db(a, l),
      d = s?.some(Ag) || i?.some((v) => typeof v != 'function' && v.bindings.some(Ag)),
      f = Qd(null, c, null, 512 | wm(a), null, null, e, l, n, null, dm(u, n, !0));
    ((f[Ee] = u), la(f));
    let h = null;
    try {
      let v = nv(Ee, f, 2, '#host', () => c.directiveRegistry, !0, 0);
      (Dm(l, u, v),
        no(u, f),
        rf(c, f, v),
        hm(c, v, f),
        rv(c, v),
        r !== void 0 && Cb(v, this.ngContentSelectors, r),
        (h = ct(v.index, f)),
        (f[de] = h[de]),
        sf(c, f, null));
    } catch (v) {
      throw (h !== null && md(h), md(f), v);
    } finally {
      (Z(H.DynamicComponentEnd), ua());
    }
    return new Na(this.componentType, f, !!d);
  }
};
function _b(t, e, n, r) {
  let o = t ? ['ng-version', '21.2.17'] : QE(e.selectors[0]),
    i = null,
    s = null,
    a = 0;
  if (n)
    for (let u of n)
      ((a += u[Id].requiredVars),
        u.create && ((u.targetIdx = 0), (i ??= []).push(u)),
        u.update && ((u.targetIdx = 0), (s ??= []).push(u)));
  if (r)
    for (let u = 0; u < r.length; u++) {
      let d = r[u];
      if (typeof d != 'function')
        for (let f of d.bindings) {
          a += f[Id].requiredVars;
          let h = u + 1;
          (f.create && ((f.targetIdx = h), (i ??= []).push(f)),
            f.update && ((f.targetIdx = h), (s ??= []).push(f)));
        }
    }
  let c = [e];
  if (r)
    for (let u of r) {
      let d = typeof u == 'function' ? u : u.type,
        f = vu(d);
      c.push(f);
    }
  return Yd(0, null, Eb(i, s), 1, a, c, null, null, null, [o], null);
}
function Eb(t, e) {
  return !t && !e
    ? null
    : (n) => {
        if (n & 1 && t) for (let r of t) r.create();
        if (n & 2 && e) for (let r of e) r.update();
      };
}
function Ag(t) {
  let e = t[Id].kind;
  return e === 'input' || e === 'twoWay';
}
var Na = class extends Jm {
  _rootLView;
  _hasInputBindings;
  instance;
  hostView;
  changeDetectorRef;
  componentType;
  location;
  previousInputValues = null;
  _tNode;
  constructor(e, n, r) {
    (super(),
      (this._rootLView = n),
      (this._hasInputBindings = r),
      (this._tNode = oa(n[A], Ee)),
      (this.location = io(this._tNode, n)),
      (this.instance = ct(this._tNode.index, n)[de]),
      (this.hostView = this.changeDetectorRef = new Cn(n, void 0)),
      (this.componentType = e));
  }
  setInput(e, n) {
    this._hasInputBindings;
    let r = this._tNode;
    if (
      ((this.previousInputValues ??= new Map()),
      this.previousInputValues.has(e) && Object.is(this.previousInputValues.get(e), n))
    )
      return;
    let o = this._rootLView,
      i = of(r, o[A], o, e, n);
    this.previousInputValues.set(e, n);
    let s = ct(r.index, o);
    af(s, 1);
  }
  get injector() {
    return new cr(this._tNode, this._rootLView);
  }
  destroy() {
    this.hostView.destroy();
  }
  onDestroy(e) {
    this.hostView.onDestroy(e);
  }
};
function Cb(t, e, n) {
  let r = (t.projection = []);
  for (let o = 0; o < e.length; o++) {
    let i = n[o];
    r.push(i != null && i.length ? Array.from(i) : null);
  }
}
var Xt = (() => {
  class t {
    static __NG_ELEMENT_ID__ = bb;
  }
  return t;
})();
function bb() {
  let t = xe();
  return dv(t, L());
}
var Sd = class t extends Xt {
  _lContainer;
  _hostTNode;
  _hostLView;
  constructor(e, n, r) {
    (super(), (this._lContainer = e), (this._hostTNode = n), (this._hostLView = r));
  }
  get element() {
    return io(this._hostTNode, this._hostLView);
  }
  get injector() {
    return new cr(this._hostTNode, this._hostLView);
  }
  get parentInjector() {
    let e = Hd(this._hostTNode, this._hostLView);
    if (qg(e)) {
      let n = ba(e, this._hostLView),
        r = Ca(e),
        o = n[A].data[r + 8];
      return new cr(o, n);
    } else return new cr(null, this._hostLView);
  }
  clear() {
    for (; this.length > 0;) this.remove(this.length - 1);
  }
  get(e) {
    let n = Ng(this._lContainer);
    return (n !== null && n[e]) || null;
  }
  get length() {
    return this._lContainer.length - se;
  }
  createEmbeddedView(e, n, r) {
    let o, i;
    typeof r == 'number' ? (o = r) : r != null && ((o = r.index), (i = r.injector));
    let s = Cd(this._lContainer, e.ssrId),
      a = e.createEmbeddedViewImpl(n || {}, i, s);
    return (this.insertImpl(a, o, vi(this._hostTNode, s)), a);
  }
  createComponent(e, n, r, o, i, s, a) {
    let c = e && !tE(e),
      l;
    if (c) l = n;
    else {
      let C = n || {};
      ((l = C.index),
        (r = C.injector),
        (o = C.projectableNodes),
        (i = C.environmentInjector || C.ngModuleRef),
        (s = C.directives),
        (a = C.bindings));
    }
    let u = c ? e : new ro(hn(e)),
      d = r || this.parentInjector;
    if (!i && u.ngModule == null) {
      let I = (c ? d : this.parentInjector).get(re, null);
      I && (i = I);
    }
    let f = hn(u.componentType ?? {}),
      h = Cd(this._lContainer, f?.id ?? null),
      v = h?.firstChild ?? null,
      w = u.create(d, o, v, i, s, a);
    return (this.insertImpl(w.hostView, l, vi(this._hostTNode, h)), w);
  }
  insert(e, n) {
    return this.insertImpl(e, n, !0);
  }
  insertImpl(e, n, r) {
    let o = e._lView;
    if (jp(o)) {
      let a = this.indexOf(e);
      if (a !== -1) this.detach(a);
      else {
        let c = o[ve],
          l = new t(c, c[st], c[ve]);
        l.detach(l.indexOf(e));
      }
    }
    let i = this._adjustIndex(n),
      s = this._lContainer;
    return (qa(s, o, i, r), e.attachToViewContainerRef(), _u(sd(s), i, e), e);
  }
  move(e, n) {
    return this.insert(e, n);
  }
  indexOf(e) {
    let n = Ng(this._lContainer);
    return n !== null ? n.indexOf(e) : -1;
  }
  remove(e) {
    let n = this._adjustIndex(e, -1),
      r = Di(this._lContainer, n);
    r && (ni(sd(this._lContainer), n), $a(r[A], r));
  }
  detach(e) {
    let n = this._adjustIndex(e, -1),
      r = Di(this._lContainer, n);
    return r && ni(sd(this._lContainer), n) != null ? new Cn(r) : null;
  }
  _adjustIndex(e, n = 0) {
    return e ?? this.length + n;
  }
};
function Ng(t) {
  return t[si];
}
function sd(t) {
  return t[si] || (t[si] = []);
}
function dv(t, e) {
  let n,
    r = e[t.index];
  return (
    Dt(r) ? (n = r) : ((n = qm(r, e, null, t)), (e[t.index] = n), Kd(e, n)),
    Ib(n, e, t, r),
    new Sd(n, t, e)
  );
}
function wb(t, e) {
  let n = t[ee],
    r = n.createComment(''),
    o = _t(e, t),
    i = n.parentNode(o);
  return (Ta(n, i, r, n.nextSibling(o), !1), r);
}
var Ib = Mb,
  Sb = () => !1;
function Tb(t, e, n) {
  return Sb(t, e, n);
}
function Mb(t, e, n, r) {
  if (t[yn]) return;
  let o;
  (n.type & 8 ? (o = at(r)) : (o = wb(e, n)), (t[yn] = o));
}
var Td = class t {
    queryList;
    matches = null;
    constructor(e) {
      this.queryList = e;
    }
    clone() {
      return new t(this.queryList);
    }
    setDirty() {
      this.queryList.setDirty();
    }
  },
  Md = class t {
    queries;
    constructor(e = []) {
      this.queries = e;
    }
    createEmbeddedView(e) {
      let n = e.queries;
      if (n !== null) {
        let r = e.contentQueries !== null ? e.contentQueries[0] : n.length,
          o = [];
        for (let i = 0; i < r; i++) {
          let s = n.getByIndex(i),
            a = this.queries[s.indexInDeclarationView];
          o.push(a.clone());
        }
        return new t(o);
      }
      return null;
    }
    insertView(e) {
      this.dirtyQueriesWithMatches(e);
    }
    detachView(e) {
      this.dirtyQueriesWithMatches(e);
    }
    finishViewCreation(e) {
      this.dirtyQueriesWithMatches(e);
    }
    dirtyQueriesWithMatches(e) {
      for (let n = 0; n < this.queries.length; n++)
        uf(e, n).matches !== null && this.queries[n].setDirty();
    }
  },
  Ad = class {
    flags;
    read;
    predicate;
    constructor(e, n, r = null) {
      ((this.flags = n),
        (this.read = r),
        typeof e == 'string' ? (this.predicate = Pb(e)) : (this.predicate = e));
    }
  },
  Nd = class t {
    queries;
    constructor(e = []) {
      this.queries = e;
    }
    elementStart(e, n) {
      for (let r = 0; r < this.queries.length; r++) this.queries[r].elementStart(e, n);
    }
    elementEnd(e) {
      for (let n = 0; n < this.queries.length; n++) this.queries[n].elementEnd(e);
    }
    embeddedTView(e) {
      let n = null;
      for (let r = 0; r < this.length; r++) {
        let o = n !== null ? n.length : 0,
          i = this.getByIndex(r).embeddedTView(e, o);
        i && ((i.indexInDeclarationView = r), n !== null ? n.push(i) : (n = [i]));
      }
      return n !== null ? new t(n) : null;
    }
    template(e, n) {
      for (let r = 0; r < this.queries.length; r++) this.queries[r].template(e, n);
    }
    getByIndex(e) {
      return this.queries[e];
    }
    get length() {
      return this.queries.length;
    }
    track(e) {
      this.queries.push(e);
    }
  },
  xd = class t {
    metadata;
    matches = null;
    indexInDeclarationView = -1;
    crossesNgTemplate = !1;
    _declarationNodeIndex;
    _appliesToNextNode = !0;
    constructor(e, n = -1) {
      ((this.metadata = e), (this._declarationNodeIndex = n));
    }
    elementStart(e, n) {
      this.isApplyingToNode(n) && this.matchTNode(e, n);
    }
    elementEnd(e) {
      this._declarationNodeIndex === e.index && (this._appliesToNextNode = !1);
    }
    template(e, n) {
      this.elementStart(e, n);
    }
    embeddedTView(e, n) {
      return this.isApplyingToNode(e)
        ? ((this.crossesNgTemplate = !0), this.addMatch(-e.index, n), new t(this.metadata))
        : null;
    }
    isApplyingToNode(e) {
      if (this._appliesToNextNode && (this.metadata.flags & 1) !== 1) {
        let n = this._declarationNodeIndex,
          r = e.parent;
        for (; r !== null && r.type & 8 && r.index !== n;) r = r.parent;
        return n === (r !== null ? r.index : -1);
      }
      return this._appliesToNextNode;
    }
    matchTNode(e, n) {
      let r = this.metadata.predicate;
      if (Array.isArray(r))
        for (let o = 0; o < r.length; o++) {
          let i = r[o];
          (this.matchTNodeWithReadOption(e, n, Ab(n, i)),
            this.matchTNodeWithReadOption(e, n, ya(n, e, i, !1, !1)));
        }
      else
        r === bn
          ? n.type & 4 && this.matchTNodeWithReadOption(e, n, -1)
          : this.matchTNodeWithReadOption(e, n, ya(n, e, r, !1, !1));
    }
    matchTNodeWithReadOption(e, n, r) {
      if (r !== null) {
        let o = this.metadata.read;
        if (o !== null)
          if (o === Ke || o === Xt || (o === bn && n.type & 4)) this.addMatch(n.index, -2);
          else {
            let i = ya(n, e, o, !1, !1);
            i !== null && this.addMatch(n.index, i);
          }
        else this.addMatch(n.index, r);
      }
    }
    addMatch(e, n) {
      this.matches === null ? (this.matches = [e, n]) : this.matches.push(e, n);
    }
  };
function Ab(t, e) {
  let n = t.localNames;
  if (n !== null) {
    for (let r = 0; r < n.length; r += 2) if (n[r] === e) return n[r + 1];
  }
  return null;
}
function Nb(t, e) {
  return t.type & 11 ? io(t, e) : t.type & 4 ? cf(t, e) : null;
}
function xb(t, e, n, r) {
  return n === -1 ? Nb(e, t) : n === -2 ? Rb(t, e, r) : mi(t, t[A], n, e);
}
function Rb(t, e, n) {
  if (n === Ke) return io(e, t);
  if (n === bn) return cf(e, t);
  if (n === Xt) return dv(e, t);
}
function fv(t, e, n, r) {
  let o = e[Nt].queries[r];
  if (o.matches === null) {
    let i = t.data,
      s = n.matches,
      a = [];
    for (let c = 0; s !== null && c < s.length; c += 2) {
      let l = s[c];
      if (l < 0) a.push(null);
      else {
        let u = i[l];
        a.push(xb(e, u, s[c + 1], n.metadata.read));
      }
    }
    o.matches = a;
  }
  return o.matches;
}
function Rd(t, e, n, r) {
  let o = t.queries.getByIndex(n),
    i = o.matches;
  if (i !== null) {
    let s = fv(t, e, o, n);
    for (let a = 0; a < i.length; a += 2) {
      let c = i[a];
      if (c > 0) r.push(s[a / 2]);
      else {
        let l = i[a + 1],
          u = e[-c];
        for (let d = se; d < u.length; d++) {
          let f = u[d];
          f[mn] === f[ve] && Rd(f[A], f, l, r);
        }
        if (u[sr] !== null) {
          let d = u[sr];
          for (let f = 0; f < d.length; f++) {
            let h = d[f];
            Rd(h[A], h, l, r);
          }
        }
      }
    }
  }
  return r;
}
function kb(t, e) {
  return t[Nt].queries[e].queryList;
}
function Ob(t, e, n) {
  let r = new Ia((n & 4) === 4);
  return (Bp(t, e, r, r.destroy), (e[Nt] ??= new Md()).queries.push(new Td(r)) - 1);
}
function Fb(t, e, n) {
  let r = pe();
  return (
    r.firstCreatePass && (Lb(r, new Ad(t, e, n), -1), (e & 2) === 2 && (r.staticViewQueries = !0)),
    Ob(r, L(), e)
  );
}
function Pb(t) {
  return t.split(',').map((e) => e.trim());
}
function Lb(t, e, n) {
  (t.queries === null && (t.queries = new Nd()), t.queries.track(new xd(e, n)));
}
function uf(t, e) {
  return t.queries.getByIndex(e);
}
function jb(t, e) {
  let n = t[A],
    r = uf(n, e);
  return r.crossesNgTemplate ? Rd(n, t, e, []) : fv(n, t, r, e);
}
var fr = class {},
  Ya = class {};
var xa = class extends fr {
    ngModuleType;
    _parent;
    _bootstrapComponents = [];
    _r3Injector;
    instance;
    destroyCbs = [];
    componentFactoryResolver = new Aa(this);
    constructor(e, n, r, o = !0) {
      (super(), (this.ngModuleType = e), (this._parent = n));
      let i = mu(e);
      ((this._bootstrapComponents = Cm(i.bootstrap)),
        (this._r3Injector = Qu(
          e,
          n,
          [
            { provide: fr, useValue: this },
            { provide: Mi, useValue: this.componentFactoryResolver },
            ...r,
          ],
          Jo(e),
          new Set(['environment']),
        )),
        o && this.resolveInjectorInitializers());
    }
    resolveInjectorInitializers() {
      (this._r3Injector.resolveInjectorInitializers(),
        (this.instance = this._r3Injector.get(this.ngModuleType)));
    }
    get injector() {
      return this._r3Injector;
    }
    destroy() {
      let e = this._r3Injector;
      (!e.destroyed && e.destroy(), this.destroyCbs.forEach((n) => n()), (this.destroyCbs = null));
    }
    onDestroy(e) {
      this.destroyCbs.push(e);
    }
  },
  Ra = class extends Ya {
    moduleType;
    constructor(e) {
      (super(), (this.moduleType = e));
    }
    create(e) {
      return new xa(this.moduleType, e, []);
    }
  };
var _i = class extends fr {
  injector;
  componentFactoryResolver = new Aa(this);
  instance = null;
  constructor(e) {
    super();
    let n = new Xn(
      [
        ...e.providers,
        { provide: fr, useValue: this },
        { provide: Mi, useValue: this.componentFactoryResolver },
      ],
      e.parent || oi(),
      e.debugName,
      new Set(['environment']),
    );
    ((this.injector = n), e.runEnvironmentInitializers && n.resolveInjectorInitializers());
  }
  destroy() {
    this.injector.destroy();
  }
  onDestroy(e) {
    this.injector.onDestroy(e);
  }
};
function Ai(t, e, n = null) {
  return new _i({ providers: t, parent: e, debugName: n, runEnvironmentInitializers: !0 }).injector;
}
var Vb = (() => {
  class t {
    _injector;
    cachedInjectors = new Map();
    constructor(n) {
      this._injector = n;
    }
    getOrCreateStandaloneInjector(n) {
      if (!n.standalone) return null;
      if (!this.cachedInjectors.has(n)) {
        let r = bu(!1, n.type),
          o = r.length > 0 ? Ai([r], this._injector, '') : null;
        this.cachedInjectors.set(n, o);
      }
      return this.cachedInjectors.get(n);
    }
    ngOnDestroy() {
      try {
        for (let n of this.cachedInjectors.values()) n !== null && n.destroy();
      } finally {
        this.cachedInjectors.clear();
      }
    }
    static ɵprov = _({ token: t, providedIn: 'environment', factory: () => new t(M(re)) });
  }
  return t;
})();
function Ae(t) {
  return Ci(() => {
    let e = hv(t),
      n = O(m({}, e), {
        decls: t.decls,
        vars: t.vars,
        template: t.template,
        consts: t.consts || null,
        ngContentSelectors: t.ngContentSelectors,
        onPush: t.changeDetection === $d.OnPush,
        directiveDefs: null,
        pipeDefs: null,
        dependencies: (e.standalone && t.dependencies) || null,
        getStandaloneInjector: e.standalone
          ? (o) => o.get(Vb).getOrCreateStandaloneInjector(n)
          : null,
        getExternalStyles: null,
        signals: t.signals ?? !1,
        data: t.data || {},
        encapsulation: t.encapsulation || Ct.Emulated,
        styles: t.styles || ze,
        _: null,
        schemas: t.schemas || null,
        tView: null,
        id: '',
      });
    (e.standalone && gr('NgStandalone'), pv(n));
    let r = t.dependencies;
    return ((n.directiveDefs = xg(r, Ub)), (n.pipeDefs = xg(r, Ep)), (n.id = $b(n)), n);
  });
}
function Ub(t) {
  return hn(t) || vu(t);
}
function Ot(t) {
  return Ci(() => ({
    type: t.type,
    bootstrap: t.bootstrap || ze,
    declarations: t.declarations || ze,
    imports: t.imports || ze,
    exports: t.exports || ze,
    transitiveCompileScopes: null,
    schemas: t.schemas || null,
    id: t.id || null,
  }));
}
function Bb(t, e) {
  if (t == null) return pn;
  let n = {};
  for (let r in t)
    if (t.hasOwnProperty(r)) {
      let o = t[r],
        i,
        s,
        a,
        c;
      (Array.isArray(o)
        ? ((a = o[0]), (i = o[1]), (s = o[2] ?? i), (c = o[3] || null))
        : ((i = o), (s = o), (a = Ha.None), (c = null)),
        (n[i] = [r, a, c]),
        (e[i] = s));
    }
  return n;
}
function Hb(t) {
  if (t == null) return pn;
  let e = {};
  for (let n in t) t.hasOwnProperty(n) && (e[t[n]] = n);
  return e;
}
function Re(t) {
  return Ci(() => {
    let e = hv(t);
    return (pv(e), e);
  });
}
function hv(t) {
  let e = {};
  return {
    type: t.type,
    providersResolver: null,
    viewProvidersResolver: null,
    factory: null,
    hostBindings: t.hostBindings || null,
    hostVars: t.hostVars || 0,
    hostAttrs: t.hostAttrs || null,
    contentQueries: t.contentQueries || null,
    declaredInputs: e,
    inputConfig: t.inputs || pn,
    exportAs: t.exportAs || null,
    standalone: t.standalone ?? !0,
    signals: t.signals === !0,
    selectors: t.selectors || ze,
    viewQuery: t.viewQuery || null,
    features: t.features || null,
    setInput: null,
    resolveHostDirectives: null,
    hostDirectives: null,
    controlDef: null,
    inputs: Bb(t.inputs, e),
    outputs: Hb(t.outputs),
    debugInfo: null,
  };
}
function pv(t) {
  t.features?.forEach((e) => e(t));
}
function xg(t, e) {
  return t
    ? () => {
        let n = typeof t == 'function' ? t() : t,
          r = [];
        for (let o of n) {
          let i = e(o);
          i !== null && r.push(i);
        }
        return r;
      }
    : null;
}
function $b(t) {
  let e = 0,
    n = typeof t.consts == 'function' ? '' : t.consts,
    r = [
      t.selectors,
      t.ngContentSelectors,
      t.hostVars,
      t.hostAttrs,
      n,
      t.vars,
      t.decls,
      t.encapsulation,
      t.standalone,
      t.signals,
      t.exportAs,
      JSON.stringify(t.inputs),
      JSON.stringify(t.outputs),
      Object.getOwnPropertyNames(t.type.prototype),
      !!t.contentQueries,
      !!t.viewQuery,
    ];
  for (let i of r.join('|')) e = (Math.imul(31, e) + i.charCodeAt(0)) << 0;
  return ((e += 2147483648), 'c' + e);
}
function zb(t) {
  return Object.getPrototypeOf(t.prototype).constructor;
}
function vr(t) {
  let e = zb(t.type),
    n = !0,
    r = [t];
  for (; e && e !== Function.prototype && e !== Object.prototype;) {
    let o,
      i = Object.hasOwn(e, ei) ? e[ei] : void 0,
      s = Object.hasOwn(e, ti) ? e[ti] : void 0;
    if (xt(t)) o = i ?? s;
    else {
      if (i) throw new D(903, !1);
      o = s;
    }
    if (o) {
      if (n) {
        r.push(o);
        let c = t;
        ((c.inputs = ad(t.inputs)),
          (c.declaredInputs = ad(t.declaredInputs)),
          (c.outputs = ad(t.outputs)));
        let l = o.hostBindings;
        l && Yb(t, l);
        let u = o.viewQuery,
          d = o.contentQueries;
        if (
          (u && qb(t, u),
          d && Zb(t, d),
          Gb(t, o),
          _p(t.outputs, o.outputs),
          xt(o) && o.data.animation)
        ) {
          let f = t.data;
          f.animation = (f.animation || []).concat(o.data.animation);
        }
      }
      let a = o.features;
      if (a)
        for (let c = 0; c < a.length; c++) {
          let l = a[c];
          (l && l.ngInherit && l(t), l === vr && (n = !1));
        }
    }
    e = Object.getPrototypeOf(e);
  }
  Wb(r);
}
function Gb(t, e) {
  for (let n in e.inputs) {
    if (!e.inputs.hasOwnProperty(n) || t.inputs.hasOwnProperty(n)) continue;
    let r = e.inputs[n];
    r !== void 0 && ((t.inputs[n] = r), (t.declaredInputs[n] = e.declaredInputs[n]));
  }
}
function Wb(t) {
  let e = 0,
    n = null;
  for (let r = t.length - 1; r >= 0; r--) {
    let o = t[r];
    ((o.hostVars = e += o.hostVars), (o.hostAttrs = to(o.hostAttrs, (n = to(n, o.hostAttrs)))));
  }
}
function ad(t) {
  return t === pn ? {} : t === ze ? [] : t;
}
function qb(t, e) {
  let n = t.viewQuery;
  n
    ? (t.viewQuery = (r, o) => {
        (e(r, o), n(r, o));
      })
    : (t.viewQuery = e);
}
function Zb(t, e) {
  let n = t.contentQueries;
  n
    ? (t.contentQueries = (r, o, i) => {
        (e(r, o, i), n(r, o, i));
      })
    : (t.contentQueries = e);
}
function Yb(t, e) {
  let n = t.hostBindings;
  n
    ? (t.hostBindings = (r, o) => {
        (e(r, o), n(r, o));
      })
    : (t.hostBindings = e);
}
function gv(t, e, n, r, o, i, s, a) {
  if (n.firstCreatePass) {
    t.mergedAttrs = to(t.mergedAttrs, t.attrs);
    let u = (t.tView = Yd(
      2,
      t,
      o,
      i,
      s,
      n.directiveRegistry,
      n.pipeRegistry,
      null,
      n.schemas,
      n.consts,
      null,
    ));
    n.queries !== null && (n.queries.template(n, t), (u.queries = n.queries.embeddedTView(t)));
  }
  (a && (t.flags |= a), Jr(t, !1));
  let c = Kb(n, e, t, r);
  (da() && tf(n, e, c, t), no(c, e));
  let l = qm(c, e, c, t);
  ((e[r + Ee] = l), Kd(e, l), Tb(l, t, e));
}
function Qb(t, e, n, r, o, i, s, a, c, l, u) {
  let d = n + Ee,
    f;
  return (
    e.firstCreatePass
      ? ((f = Ti(e, d, 4, s || null, a || null)),
        ju() && ev(e, t, f, lt(e.consts, l), Fm),
        zg(e, f))
      : (f = e.data[d]),
    gv(f, t, e, n, r, o, i, c),
    ai(f) && rf(e, t, f),
    l != null && Ga(t, f, u),
    f
  );
}
function ka(t, e, n, r, o, i, s, a, c, l, u) {
  let d = n + Ee,
    f;
  if (e.firstCreatePass) {
    if (((f = Ti(e, d, 4, s || null, a || null)), l != null)) {
      let h = lt(e.consts, l);
      f.localNames = [];
      for (let v = 0; v < h.length; v += 2) f.localNames.push(h[v], -1);
    }
  } else f = e.data[d];
  return (gv(f, t, e, n, r, o, i, c), l != null && Ga(t, f, u), f);
}
function yr(t, e, n, r, o, i, s, a) {
  let c = L(),
    l = pe(),
    u = lt(l.consts, i);
  return (Qb(c, l, t, e, n, r, o, u, void 0, s, a), yr);
}
var Kb = Jb;
function Jb(t, e, n, r) {
  return (fa(!0), e[ee].createComment(''));
}
var df = (() => {
  class t {
    log(n) {
      console.log(n);
    }
    warn(n) {
      console.warn(n);
    }
    static ɵfac = function (r) {
      return new (r || t)();
    };
    static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'platform' });
  }
  return t;
})();
function ff(t) {
  return typeof t == 'function' && t[De] !== void 0;
}
function hf(t) {
  return ff(t) && typeof t.set == 'function';
}
var pf = new E('');
function Sn(t) {
  return !!t && typeof t.then == 'function';
}
function gf(t) {
  return !!t && typeof t.subscribe == 'function';
}
var mv = new E('');
var mf = (() => {
    class t {
      resolve;
      reject;
      initialized = !1;
      done = !1;
      donePromise = new Promise((n, r) => {
        ((this.resolve = n), (this.reject = r));
      });
      appInits = g(mv, { optional: !0 }) ?? [];
      injector = g(Ge);
      constructor() {}
      runInitializers() {
        if (this.initialized) return;
        let n = [];
        for (let o of this.appInits) {
          let i = _e(this.injector, o);
          if (Sn(i)) n.push(i);
          else if (gf(i)) {
            let s = new Promise((a, c) => {
              i.subscribe({ complete: a, error: c });
            });
            n.push(s);
          }
        }
        let r = () => {
          ((this.done = !0), this.resolve());
        };
        (Promise.all(n)
          .then(() => {
            r();
          })
          .catch((o) => {
            this.reject(o);
          }),
          n.length === 0 && r(),
          (this.initialized = !0));
      }
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
    }
    return t;
  })(),
  Qa = new E('');
function vv() {
  Ol(() => {
    let t = '';
    throw new D(600, t);
  });
}
function yv(t) {
  return t.isBoundToModule;
}
var Xb = 10;
var Dr = (() => {
  class t {
    _runningTick = !1;
    _destroyed = !1;
    _destroyListeners = [];
    _views = [];
    internalErrorHandler = g(Qe);
    afterRenderManager = g(Tm);
    zonelessEnabled = g(di);
    rootEffectScheduler = g(nd);
    dirtyFlags = 0;
    tracingSnapshot = null;
    allTestViews = new Set();
    autoDetectTestViews = new Set();
    includeAllTestViews = !1;
    afterTick = new ne();
    get allViews() {
      return [
        ...(this.includeAllTestViews ? this.allTestViews : this.autoDetectTestViews).keys(),
        ...this._views,
      ];
    }
    get destroyed() {
      return this._destroyed;
    }
    componentTypes = [];
    components = [];
    internalPendingTask = g(Qt);
    get isStable() {
      return this.internalPendingTask.hasPendingTasksObservable.pipe(q((n) => !n));
    }
    constructor() {
      g(In, { optional: !0 });
    }
    whenStable() {
      let n;
      return new Promise((r) => {
        n = this.isStable.subscribe({
          next: (o) => {
            o && r();
          },
        });
      }).finally(() => {
        n.unsubscribe();
      });
    }
    _injector = g(re);
    _rendererFactory = null;
    get injector() {
      return this._injector;
    }
    bootstrap(n, r) {
      return this.bootstrapImpl(n, r);
    }
    bootstrapImpl(n, r, o = Ge.NULL) {
      return this._injector.get(Fe).run(() => {
        Z(H.BootstrapComponentStart);
        let s = n instanceof Za;
        if (!this._injector.get(mf).done) {
          let v = '';
          throw new D(405, v);
        }
        let c;
        (s ? (c = n) : (c = this._injector.get(Mi).resolveComponentFactory(n)),
          this.componentTypes.push(c.componentType));
        let l = yv(c) ? void 0 : this._injector.get(fr),
          u = r || c.selector,
          d = c.create(o, [], u, l),
          f = d.location.nativeElement,
          h = d.injector.get(pf, null);
        return (
          h?.registerApplication(f),
          d.onDestroy(() => {
            (this.detachView(d.hostView), gi(this.components, d), h?.unregisterApplication(f));
          }),
          this._loadComponent(d),
          Z(H.BootstrapComponentEnd, d),
          d
        );
      });
    }
    tick() {
      (this.zonelessEnabled || (this.dirtyFlags |= 1), this._tick());
    }
    _tick() {
      (Z(H.ChangeDetectionStart),
        this.tracingSnapshot !== null
          ? this.tracingSnapshot.run(Xd.CHANGE_DETECTION, this.tickImpl)
          : this.tickImpl());
    }
    tickImpl = () => {
      if (this._runningTick) throw (Z(H.ChangeDetectionEnd), new D(101, !1));
      let n = T(null);
      try {
        ((this._runningTick = !0), this.synchronize());
      } finally {
        ((this._runningTick = !1),
          this.tracingSnapshot?.dispose(),
          (this.tracingSnapshot = null),
          T(n),
          this.afterTick.next(),
          Z(H.ChangeDetectionEnd));
      }
    };
    synchronize() {
      this._rendererFactory === null &&
        !this._injector.destroyed &&
        (this._rendererFactory = this._injector.get(dr, null, { optional: !0 }));
      let n = 0;
      for (; this.dirtyFlags !== 0 && n++ < Xb;) {
        Z(H.ChangeDetectionSyncStart);
        try {
          this.synchronizeOnce();
        } finally {
          Z(H.ChangeDetectionSyncEnd);
        }
      }
    }
    synchronizeOnce() {
      this.dirtyFlags & 16 && ((this.dirtyFlags &= -17), this.rootEffectScheduler.flush());
      let n = !1;
      if (this.dirtyFlags & 7) {
        let r = !!(this.dirtyFlags & 1);
        ((this.dirtyFlags &= -8), (this.dirtyFlags |= 8));
        for (let { _lView: o } of this.allViews) {
          if (!r && !ci(o)) continue;
          let i = r && !this.zonelessEnabled ? 0 : 1;
          ($m(o, i), (n = !0));
        }
        if (((this.dirtyFlags &= -5), this.syncDirtyFlagsWithViews(), this.dirtyFlags & 23)) return;
      }
      (n || (this._rendererFactory?.begin?.(), this._rendererFactory?.end?.()),
        this.dirtyFlags & 8 && ((this.dirtyFlags &= -9), this.afterRenderManager.execute()),
        this.syncDirtyFlagsWithViews());
    }
    syncDirtyFlagsWithViews() {
      if (this.allViews.some(({ _lView: n }) => ci(n))) {
        this.dirtyFlags |= 2;
        return;
      } else this.dirtyFlags &= -8;
    }
    attachView(n) {
      let r = n;
      (this._views.push(r), r.attachToAppRef(this));
    }
    detachView(n) {
      let r = n;
      (gi(this._views, r), r.detachFromAppRef());
    }
    _loadComponent(n) {
      this.attachView(n.hostView);
      try {
        this.tick();
      } catch (o) {
        this.internalErrorHandler(o);
      }
      (this.components.push(n), this._injector.get(Qa, []).forEach((o) => o(n)));
    }
    ngOnDestroy() {
      if (!this._destroyed)
        try {
          (this._destroyListeners.forEach((n) => n()),
            this._views.slice().forEach((n) => n.destroy()));
        } finally {
          ((this._destroyed = !0), (this._views = []), (this._destroyListeners = []));
        }
    }
    onDestroy(n) {
      return (this._destroyListeners.push(n), () => gi(this._destroyListeners, n));
    }
    destroy() {
      if (this._destroyed) throw new D(406, !1);
      let n = this._injector;
      n.destroy && !n.destroyed && n.destroy();
    }
    get viewCount() {
      return this._views.length;
    }
    static ɵfac = function (r) {
      return new (r || t)();
    };
    static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
  }
  return t;
})();
function gi(t, e) {
  let n = t.indexOf(e);
  n > -1 && t.splice(n, 1);
}
function Ni(t, e, n, r) {
  let o = L(),
    i = Dn();
  if (Jt(o, i, e)) {
    let s = pe(),
      a = ui();
    TC(a, o, t, e, n, r);
  }
  return Ni;
}
var kd = class {
  destroy(e) {}
  updateValue(e, n) {}
  swap(e, n) {
    let r = Math.min(e, n),
      o = Math.max(e, n),
      i = this.detach(o);
    if (o - r > 1) {
      let s = this.detach(r);
      (this.attach(r, i), this.attach(o, s));
    } else this.attach(r, i);
  }
  move(e, n) {
    this.attach(n, this.detach(e));
  }
};
function cd(t, e, n, r, o) {
  return t === n && Object.is(e, r) ? 1 : Object.is(o(t, e), o(n, r)) ? -1 : 0;
}
function ew(t, e, n, r) {
  let o,
    i,
    s = 0,
    a = t.length - 1,
    c = void 0;
  if (Array.isArray(e)) {
    T(r);
    let l = e.length - 1;
    for (T(null); s <= a && s <= l;) {
      let u = t.at(s),
        d = e[s],
        f = cd(s, u, s, d, n);
      if (f !== 0) {
        (f < 0 && t.updateValue(s, d), s++);
        continue;
      }
      let h = t.at(a),
        v = e[l],
        w = cd(a, h, l, v, n);
      if (w !== 0) {
        (w < 0 && t.updateValue(a, v), a--, l--);
        continue;
      }
      let C = n(s, u),
        I = n(a, h),
        X = n(s, d);
      if (Object.is(X, I)) {
        let we = n(l, v);
        (Object.is(we, C) ? (t.swap(s, a), t.updateValue(a, v), l--, a--) : t.move(a, s),
          t.updateValue(s, d),
          s++);
        continue;
      }
      if (((o ??= new Oa()), (i ??= kg(t, s, a, n)), Od(t, o, s, X)))
        (t.updateValue(s, d), s++, a++);
      else if (i.has(X)) (o.set(C, t.detach(s)), a--);
      else {
        let we = t.create(s, e[s]);
        (t.attach(s, we), s++, a++);
      }
    }
    for (; s <= l;) (Rg(t, o, n, s, e[s]), s++);
  } else if (e != null) {
    T(r);
    let l = e[Symbol.iterator]();
    T(null);
    let u = l.next();
    for (; !u.done && s <= a;) {
      let d = t.at(s),
        f = u.value,
        h = cd(s, d, s, f, n);
      if (h !== 0) (h < 0 && t.updateValue(s, f), s++, (u = l.next()));
      else {
        ((o ??= new Oa()), (i ??= kg(t, s, a, n)));
        let v = n(s, f);
        if (Od(t, o, s, v)) (t.updateValue(s, f), s++, a++, (u = l.next()));
        else if (!i.has(v)) (t.attach(s, t.create(s, f)), s++, a++, (u = l.next()));
        else {
          let w = n(s, d);
          (o.set(w, t.detach(s)), a--);
        }
      }
    }
    for (; !u.done;) (Rg(t, o, n, t.length, u.value), (u = l.next()));
  }
  for (; s <= a;) t.destroy(t.detach(a--));
  o?.forEach((l) => {
    t.destroy(l);
  });
}
function Od(t, e, n, r) {
  return e !== void 0 && e.has(r) ? (t.attach(n, e.get(r)), e.delete(r), !0) : !1;
}
function Rg(t, e, n, r, o) {
  if (Od(t, e, r, n(r, o))) t.updateValue(r, o);
  else {
    let i = t.create(r, o);
    t.attach(r, i);
  }
}
function kg(t, e, n, r) {
  let o = new Set();
  for (let i = e; i <= n; i++) o.add(r(i, t.at(i)));
  return o;
}
var Oa = class {
  kvMap = new Map();
  _vMap = void 0;
  has(e) {
    return this.kvMap.has(e);
  }
  delete(e) {
    if (!this.has(e)) return !1;
    let n = this.kvMap.get(e);
    return (
      this._vMap !== void 0 && this._vMap.has(n)
        ? (this.kvMap.set(e, this._vMap.get(n)), this._vMap.delete(n))
        : this.kvMap.delete(e),
      !0
    );
  }
  get(e) {
    return this.kvMap.get(e);
  }
  set(e, n) {
    if (this.kvMap.has(e)) {
      let r = this.kvMap.get(e);
      this._vMap === void 0 && (this._vMap = new Map());
      let o = this._vMap;
      for (; o.has(r);) r = o.get(r);
      o.set(r, n);
    } else this.kvMap.set(e, n);
  }
  forEach(e) {
    for (let [n, r] of this.kvMap)
      if ((e(r, n), this._vMap !== void 0)) {
        let o = this._vMap;
        for (; o.has(r);) ((r = o.get(r)), e(r, n));
      }
  }
};
function en(t, e, n, r, o, i, s, a) {
  gr('NgControlFlow');
  let c = L(),
    l = pe(),
    u = lt(l.consts, i);
  return (ka(c, l, t, e, n, r, o, u, 256, s, a), vf);
}
function vf(t, e, n, r, o, i, s, a) {
  gr('NgControlFlow');
  let c = L(),
    l = pe(),
    u = lt(l.consts, i);
  return (ka(c, l, t, e, n, r, o, u, 512, s, a), vf);
}
function tn(t, e) {
  gr('NgControlFlow');
  let n = L(),
    r = Dn(),
    o = n[r] !== bt ? n[r] : -1,
    i = o !== -1 ? Fa(n, Ee + o) : void 0,
    s = 0;
  if (Jt(n, r, t)) {
    let a = T(null);
    try {
      if ((i !== void 0 && Ym(i, s), t !== -1)) {
        let c = Ee + t,
          l = Fa(n, c),
          u = jd(n[A], c),
          d = Km(l, u, n),
          f = Wa(n, u, e, { dehydratedView: d });
        qa(l, f, s, vi(u, d));
      }
    } finally {
      T(a);
    }
  } else if (i !== void 0) {
    let a = Zm(i, s);
    a !== void 0 && (a[de] = e);
  }
}
var Fd = class {
  lContainer;
  $implicit;
  $index;
  constructor(e, n, r) {
    ((this.lContainer = e), (this.$implicit = n), (this.$index = r));
  }
  get $count() {
    return this.lContainer.length - se;
  }
};
var Pd = class {
  hasEmptyBlock;
  trackByFn;
  liveCollection;
  constructor(e, n, r) {
    ((this.hasEmptyBlock = e), (this.trackByFn = n), (this.liveCollection = r));
  }
};
function yf(t, e, n, r, o, i, s, a, c, l, u, d, f) {
  gr('NgControlFlow');
  let h = L(),
    v = pe(),
    w = c !== void 0,
    C = L(),
    I = a ? s.bind(C[We][de]) : s,
    X = new Pd(w, I);
  ((C[Ee + t] = X),
    ka(h, v, t + 1, e, n, r, o, lt(v.consts, i), 256),
    w && ka(h, v, t + 2, c, l, u, d, lt(v.consts, f), 512));
}
var Ld = class extends kd {
  lContainer;
  hostLView;
  templateTNode;
  operationsCounter = void 0;
  needsIndexUpdate = !1;
  constructor(e, n, r) {
    (super(), (this.lContainer = e), (this.hostLView = n), (this.templateTNode = r));
  }
  get length() {
    return this.lContainer.length - se;
  }
  at(e) {
    return this.getLView(e)[de].$implicit;
  }
  attach(e, n) {
    let r = n[Zr];
    ((this.needsIndexUpdate ||= e !== this.length),
      qa(this.lContainer, n, e, vi(this.templateTNode, r)),
      tw(this.lContainer, e));
  }
  detach(e) {
    return (
      (this.needsIndexUpdate ||= e !== this.length - 1),
      nw(this.lContainer, e),
      rw(this.lContainer, e)
    );
  }
  create(e, n) {
    let r = Cd(this.lContainer, this.templateTNode.tView.ssrId);
    return Wa(this.hostLView, this.templateTNode, new Fd(this.lContainer, n, e), {
      dehydratedView: r,
    });
  }
  destroy(e) {
    $a(e[A], e);
  }
  updateValue(e, n) {
    this.getLView(e)[de].$implicit = n;
  }
  reset() {
    this.needsIndexUpdate = !1;
  }
  updateIndexes() {
    if (this.needsIndexUpdate)
      for (let e = 0; e < this.length; e++) this.getLView(e)[de].$index = e;
  }
  getLView(e) {
    return ow(this.lContainer, e);
  }
};
function Df(t) {
  let e = T(null),
    n = _n();
  try {
    let r = L(),
      o = r[A],
      i = r[n],
      s = n + 1,
      a = Fa(r, s);
    if (i.liveCollection === void 0) {
      let l = jd(o, s);
      i.liveCollection = new Ld(a, r, l);
    } else i.liveCollection.reset();
    let c = i.liveCollection;
    if ((ew(c, t, i.trackByFn, e), c.updateIndexes(), i.hasEmptyBlock)) {
      let l = Dn(),
        u = c.length === 0;
      if (Jt(r, l, u)) {
        let d = n + 2,
          f = Fa(r, d);
        if (u) {
          let h = jd(o, d),
            v = Km(f, h, r),
            w = Wa(r, h, void 0, { dehydratedView: v });
          qa(f, w, 0, vi(h, v));
        } else (o.firstUpdatePass && KC(f), Ym(f, 0));
      }
    }
  } finally {
    T(e);
  }
}
function Fa(t, e) {
  return t[e];
}
function tw(t, e) {
  if (t.length <= se) return;
  let n = se + e,
    r = t[n],
    o = r ? r[vn] : void 0;
  if (r && o && o.detachedLeaveAnimationFns && o.detachedLeaveAnimationFns.length > 0) {
    let i = r[Wt];
    (rC(i, o), ur.delete(r[qt]), (o.detachedLeaveAnimationFns = void 0));
  }
}
function nw(t, e) {
  if (t.length <= se) return;
  let n = se + e,
    r = t[n],
    o = r ? r[vn] : void 0;
  o && o.leave && o.leave.size > 0 && (o.detachedLeaveAnimationFns = []);
}
function rw(t, e) {
  return Di(t, e);
}
function ow(t, e) {
  return Zm(t, e);
}
function jd(t, e) {
  return oa(t, e);
}
function ae(t, e, n) {
  let r = L(),
    o = Dn();
  if (Jt(r, o, e)) {
    let i = pe(),
      s = ui();
    km(s, r, t, e, r[ee], n);
  }
  return ae;
}
function Og(t, e, n, r, o) {
  of(e, t, n, o ? 'class' : 'style', r);
}
function y(t, e, n, r) {
  let o = L(),
    i = o[A],
    s = t + Ee,
    a = i.firstCreatePass ? nv(s, o, 2, e, Fm, ju(), n, r) : i.data[s];
  if (Yt(a)) {
    let c = o[yt].tracingService;
    if (c && c.componentCreate) {
      let l = i.data[a.directiveStart + a.componentOffset];
      return c.componentCreate(lv(l), () => (Fg(t, e, o, a, r), y));
    }
  }
  return (Fg(t, e, o, a, r), y);
}
function Fg(t, e, n, r, o) {
  if ((Pm(r, n, t, e, Dv), ai(r))) {
    let i = n[A];
    (rf(i, n, r), hm(i, r, n));
  }
  o != null && Ga(n, r);
}
function b() {
  let t = pe(),
    e = xe(),
    n = Lm(e);
  return (
    t.firstCreatePass && rv(t, n),
    Vu(n) && Uu(),
    Lu(),
    n.classesWithoutHost != null && aE(n) && Og(t, n, L(), n.classesWithoutHost, !0),
    n.stylesWithoutHost != null && cE(n) && Og(t, n, L(), n.stylesWithoutHost, !1),
    b
  );
}
function ce(t, e, n, r) {
  return (y(t, e, n, r), b(), ce);
}
function je(t, e, n, r) {
  let o = L(),
    i = o[A],
    s = t + Ee,
    a = i.firstCreatePass ? db(s, i, 2, e, n, r) : i.data[s];
  return (Pm(a, o, t, e, Dv), r != null && Ga(o, a), je);
}
function Ve() {
  let t = xe(),
    e = Lm(t);
  return (Vu(e) && Uu(), Lu(), Ve);
}
var Dv = (t, e, n, r, o) => (fa(!0), mm(e[ee], r, Yu()));
function so() {
  return L();
}
function Ka(t, e, n) {
  let r = L(),
    o = Dn();
  if (Jt(r, o, e)) {
    let i = pe(),
      s = ui();
    Om(s, r, t, e, r[ee], n);
  }
  return Ka;
}
var xi = 'en-US';
var iw = xi;
function _v(t) {
  typeof t == 'string' && (iw = t.toLowerCase().replace(/_/g, '-'));
}
function Y(t, e, n) {
  let r = L(),
    o = pe(),
    i = xe();
  return (Ev(o, r, r[ee], i, t, e, n), Y);
}
function _r(t, e, n) {
  let r = L(),
    o = pe(),
    i = xe();
  return ((i.type & 3 || n) && av(i, o, r, n, r[ee], t, e, _a(i, r, e)), _r);
}
function Ev(t, e, n, r, o, i, s) {
  let a = !0,
    c = null;
  if (((r.type & 3 || s) && ((c ??= _a(r, e, i)), av(r, t, e, s, n, o, i, c) && (a = !1)), a)) {
    let l = r.outputs?.[o],
      u = r.hostDirectiveOutputs?.[o];
    if (u && u.length)
      for (let d = 0; d < u.length; d += 2) {
        let f = u[d],
          h = u[d + 1];
        ((c ??= _a(r, e, i)), Mg(r, e, f, h, o, c));
      }
    if (l && l.length) for (let d of l) ((c ??= _a(r, e, i)), Mg(r, e, d, o, o, c));
  }
}
function le(t = 1) {
  return ng(t);
}
function ao(t, e, n) {
  return (Fb(t, e, n), ao);
}
function Er(t) {
  let e = L(),
    n = pe(),
    r = Wu();
  ca(r + 1);
  let o = uf(n, r);
  if (t.dirty && Lp(e) === ((o.metadata.flags & 2) === 2)) {
    if (o.matches === null) t.reset([]);
    else {
      let i = jb(e, r);
      (t.reset(i, EE), t.notifyOnChanges());
    }
    return !0;
  }
  return !1;
}
function Cr() {
  return kb(L(), Wu());
}
function ga(t, e) {
  return (t << 17) | (e << 2);
}
function hr(t) {
  return (t >> 17) & 32767;
}
function sw(t) {
  return (t & 2) == 2;
}
function aw(t, e) {
  return (t & 131071) | (e << 17);
}
function Vd(t) {
  return t | 2;
}
function oo(t) {
  return (t & 131068) >> 2;
}
function ld(t, e) {
  return (t & -131069) | (e << 2);
}
function cw(t) {
  return (t & 1) === 1;
}
function Ud(t) {
  return t | 1;
}
function lw(t, e, n, r, o, i) {
  let s = i ? e.classBindings : e.styleBindings,
    a = hr(s),
    c = oo(s);
  t[r] = n;
  let l = !1,
    u;
  if (Array.isArray(n)) {
    let d = n;
    ((u = d[1]), (u === null || qr(d, u) > 0) && (l = !0));
  } else u = n;
  if (o)
    if (c !== 0) {
      let f = hr(t[a + 1]);
      ((t[r + 1] = ga(f, a)),
        f !== 0 && (t[f + 1] = ld(t[f + 1], r)),
        (t[a + 1] = aw(t[a + 1], r)));
    } else ((t[r + 1] = ga(a, 0)), a !== 0 && (t[a + 1] = ld(t[a + 1], r)), (a = r));
  else ((t[r + 1] = ga(c, 0)), a === 0 ? (a = r) : (t[c + 1] = ld(t[c + 1], r)), (c = r));
  (l && (t[r + 1] = Vd(t[r + 1])),
    Pg(t, u, r, !0),
    Pg(t, u, r, !1),
    uw(e, u, t, r, i),
    (s = ga(a, c)),
    i ? (e.classBindings = s) : (e.styleBindings = s));
}
function uw(t, e, n, r, o) {
  let i = o ? t.residualClasses : t.residualStyles;
  i != null && typeof e == 'string' && qr(i, e) >= 0 && (n[r + 1] = Ud(n[r + 1]));
}
function Pg(t, e, n, r) {
  let o = t[n + 1],
    i = e === null,
    s = r ? hr(o) : oo(o),
    a = !1;
  for (; s !== 0 && (a === !1 || i);) {
    let c = t[s],
      l = t[s + 1];
    (dw(c, e) && ((a = !0), (t[s + 1] = r ? Ud(l) : Vd(l))), (s = r ? hr(l) : oo(l)));
  }
  a && (t[n + 1] = r ? Vd(o) : Ud(o));
}
function dw(t, e) {
  return t === null || e == null || (Array.isArray(t) ? t[1] : t) === e
    ? !0
    : Array.isArray(t) && typeof e == 'string'
      ? qr(t, e) >= 0
      : !1;
}
function Ja(t, e, n) {
  return (Cv(t, e, n, !1), Ja);
}
function Je(t, e) {
  return (Cv(t, e, null, !0), Je);
}
function Cv(t, e, n, r) {
  let o = L(),
    i = pe(),
    s = Zp(2);
  if ((i.firstUpdatePass && hw(i, t, s, r), e !== bt && Jt(o, s, e))) {
    let a = i.data[_n()];
    yw(i, a, o, o[ee], t, (o[s + 1] = Dw(e, n)), r, s);
  }
}
function fw(t, e) {
  return e >= t.expandoStartIndex;
}
function hw(t, e, n, r) {
  let o = t.data;
  if (o[n + 1] === null) {
    let i = o[_n()],
      s = fw(t, n);
    (_w(i, r) && e === null && !s && (e = !1), (e = pw(o, i, e, r)), lw(o, i, e, n, s, r));
  }
}
function pw(t, e, n, r) {
  let o = Jp(t),
    i = r ? e.residualClasses : e.residualStyles;
  if (o === null)
    (r ? e.classBindings : e.styleBindings) === 0 &&
      ((n = ud(null, t, e, n, r)), (n = Ei(n, e.attrs, r)), (i = null));
  else {
    let s = e.directiveStylingLast;
    if (s === -1 || t[s] !== o)
      if (((n = ud(o, t, e, n, r)), i === null)) {
        let c = gw(t, e, r);
        c !== void 0 &&
          Array.isArray(c) &&
          ((c = ud(null, t, e, c[1], r)), (c = Ei(c, e.attrs, r)), mw(t, e, r, c));
      } else i = vw(t, e, r);
  }
  return (i !== void 0 && (r ? (e.residualClasses = i) : (e.residualStyles = i)), n);
}
function gw(t, e, n) {
  let r = n ? e.classBindings : e.styleBindings;
  if (oo(r) !== 0) return t[hr(r)];
}
function mw(t, e, n, r) {
  let o = n ? e.classBindings : e.styleBindings;
  t[hr(o)] = r;
}
function vw(t, e, n) {
  let r,
    o = e.directiveEnd;
  for (let i = 1 + e.directiveStylingLast; i < o; i++) {
    let s = t[i].hostAttrs;
    r = Ei(r, s, n);
  }
  return Ei(r, e.attrs, n);
}
function ud(t, e, n, r, o) {
  let i = null,
    s = n.directiveEnd,
    a = n.directiveStylingLast;
  for (
    a === -1 ? (a = n.directiveStart) : a++;
    a < s && ((i = e[a]), (r = Ei(r, i.hostAttrs, o)), i !== t);
  )
    a++;
  return (t !== null && (n.directiveStylingLast = a), r);
}
function Ei(t, e, n) {
  let r = n ? 1 : 2,
    o = -1;
  if (e !== null)
    for (let i = 0; i < e.length; i++) {
      let s = e[i];
      typeof s == 'number'
        ? (o = s)
        : o === r &&
          (Array.isArray(t) || (t = t === void 0 ? [] : ['', t]), Mp(t, s, n ? !0 : e[++i]));
    }
  return t === void 0 ? null : t;
}
function yw(t, e, n, r, o, i, s, a) {
  if (!(e.type & 3)) return;
  let c = t.data,
    l = c[a + 1],
    u = cw(l) ? Lg(c, e, n, o, oo(l), s) : void 0;
  if (!Pa(u)) {
    Pa(i) || (sw(l) && (i = Lg(c, null, n, o, a, s)));
    let d = xu(_n(), n);
    yC(r, s, d, o, i);
  }
}
function Lg(t, e, n, r, o, i) {
  let s = e === null,
    a;
  for (; o > 0;) {
    let c = t[o],
      l = Array.isArray(c),
      u = l ? c[1] : c,
      d = u === null,
      f = n[o + 1];
    f === bt && (f = d ? ze : void 0);
    let h = d ? ta(f, r) : u === r ? f : void 0;
    if ((l && !Pa(h) && (h = ta(c, r)), Pa(h) && ((a = h), s))) return a;
    let v = t[o + 1];
    o = s ? hr(v) : oo(v);
  }
  if (e !== null) {
    let c = i ? e.residualClasses : e.residualStyles;
    c != null && (a = ta(c, r));
  }
  return a;
}
function Pa(t) {
  return t !== void 0;
}
function Dw(t, e) {
  return (
    t == null ||
      t === '' ||
      (typeof e == 'string' ? (t = t + e) : typeof t == 'object' && (t = Jo(Ua(t)))),
    t
  );
}
function _w(t, e) {
  return (t.flags & (e ? 8 : 16)) !== 0;
}
function S(t, e = '') {
  let n = L(),
    r = pe(),
    o = t + Ee,
    i = r.firstCreatePass ? Ti(r, o, 1, e, null) : r.data[o],
    s = Ew(r, n, i, e);
  ((n[o] = s), da() && tf(r, n, s, i), Jr(i, !1));
}
var Ew = (t, e, n, r) => (fa(!0), OE(e[ee], r));
function Cw(t, e, n, r = '') {
  return Jt(t, Dn(), n) ? e + Js(n) + r : bt;
}
function br(t) {
  return (Be('', t), br);
}
function Be(t, e, n) {
  let r = L(),
    o = Cw(r, t, e, n);
  return (o !== bt && bw(r, _n(), o), Be);
}
function bw(t, e, n) {
  let r = xu(e, t);
  FE(t[ee], r, n);
}
function Xa(t, e, n) {
  hf(e) && (e = e());
  let r = L(),
    o = Dn();
  if (Jt(r, o, e)) {
    let i = pe(),
      s = ui();
    km(s, r, t, e, r[ee], n);
  }
  return Xa;
}
function _f(t, e) {
  let n = hf(t);
  return (n && t.set(e), n);
}
function ec(t, e) {
  let n = L(),
    r = pe(),
    o = xe();
  return (Ev(r, n, n[ee], o, t, e), ec);
}
function jg(t, e, n) {
  let r = pe();
  r.firstCreatePass && bv(e, r.data, r.blueprint, xt(t), n);
}
function bv(t, e, n, r, o) {
  if (((t = Me(t)), Array.isArray(t))) for (let i = 0; i < t.length; i++) bv(t[i], e, n, r, o);
  else {
    let i = pe(),
      s = L(),
      a = xe(),
      c = Jn(t) ? t : Me(t.provide),
      l = Iu(t),
      u = a.providerIndexes & 1048575,
      d = a.directiveStart,
      f = a.providerIndexes >> 20;
    if (Jn(t) || !t.multi) {
      let h = new lr(l, o, j, null),
        v = fd(c, e, o ? u : u + f, d);
      v === -1
        ? (pd(wa(a, s), i, c),
          dd(i, t, e.length),
          e.push(c),
          a.directiveStart++,
          a.directiveEnd++,
          o && (a.providerIndexes += 1048576),
          n.push(h),
          s.push(h))
        : ((n[v] = h), (s[v] = h));
    } else {
      let h = fd(c, e, u + f, d),
        v = fd(c, e, u, u + f),
        w = h >= 0 && n[h],
        C = v >= 0 && n[v];
      if ((o && !C) || (!o && !w)) {
        pd(wa(a, s), i, c);
        let I = Sw(o ? Iw : ww, n.length, o, r, l, t);
        (!o && C && (n[v].providerFactory = I),
          dd(i, t, e.length, 0),
          e.push(c),
          a.directiveStart++,
          a.directiveEnd++,
          o && (a.providerIndexes += 1048576),
          n.push(I),
          s.push(I));
      } else {
        let I = wv(n[o ? v : h], l, !o && r);
        dd(i, t, h > -1 ? h : v, I);
      }
      !o && r && C && n[v].componentProviders++;
    }
  }
}
function dd(t, e, n, r) {
  let o = Jn(e),
    i = kp(e);
  if (o || i) {
    let c = (i ? Me(e.useClass) : e).prototype.ngOnDestroy;
    if (c) {
      let l = t.destroyHooks || (t.destroyHooks = []);
      if (!o && e.multi) {
        let u = l.indexOf(n);
        u === -1 ? l.push(n, [r, c]) : l[u + 1].push(r, c);
      } else l.push(n, c);
    }
  }
}
function wv(t, e, n) {
  return (n && t.componentProviders++, t.multi.push(e) - 1);
}
function fd(t, e, n, r) {
  for (let o = n; o < r; o++) if (e[o] === t) return o;
  return -1;
}
function ww(t, e, n, r, o) {
  return Bd(this.multi, []);
}
function Iw(t, e, n, r, o) {
  let i = this.multi,
    s;
  if (this.providerFactory) {
    let a = this.providerFactory.componentProviders,
      c = mi(r, r[A], this.providerFactory.index, o);
    ((s = c.slice(0, a)), Bd(i, s));
    for (let l = a; l < c.length; l++) s.push(c[l]);
  } else ((s = []), Bd(i, s));
  return s;
}
function Bd(t, e) {
  for (let n = 0; n < t.length; n++) {
    let r = t[n];
    e.push(r());
  }
  return e;
}
function Sw(t, e, n, r, o, i) {
  let s = new lr(t, n, j, null);
  return ((s.multi = []), (s.index = e), (s.componentProviders = 0), wv(s, o, r && !n), s);
}
function tc(t, e) {
  return (n) => {
    ((n.providersResolver = (r, o) => jg(r, o ? o(t) : t, !1)),
      e && (n.viewProvidersResolver = (r, o) => jg(r, o ? o(e) : e, !0)));
  };
}
function co(t, e) {
  let n = Gu() + t,
    r = L();
  return r[n] === bt ? sv(r, n, e()) : fb(r, n);
}
function Ef(t, e, n) {
  return Mw(L(), Gu(), t, e, n);
}
function Tw(t, e) {
  let n = t[e];
  return n === bt ? void 0 : n;
}
function Mw(t, e, n, r, o, i) {
  let s = e + n;
  return Jt(t, s, o) ? sv(t, s + 1, i ? r.call(i, o) : r(o)) : Tw(t, s + 1);
}
var La = class {
    ngModuleFactory;
    componentFactories;
    constructor(e, n) {
      ((this.ngModuleFactory = e), (this.componentFactories = n));
    }
  },
  Cf = (() => {
    class t {
      compileModuleSync(n) {
        return new Ra(n);
      }
      compileModuleAsync(n) {
        return Promise.resolve(this.compileModuleSync(n));
      }
      compileModuleAndAllComponentsSync(n) {
        let r = this.compileModuleSync(n),
          o = mu(n),
          i = Cm(o.declarations).reduce((s, a) => {
            let c = hn(a);
            return (c && s.push(new ro(c)), s);
          }, []);
        return new La(r, i);
      }
      compileModuleAndAllComponentsAsync(n) {
        return Promise.resolve(this.compileModuleAndAllComponentsSync(n));
      }
      clearCache() {}
      clearCacheFor(n) {}
      getModuleId(n) {}
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
    }
    return t;
  })();
var Iv = (() => {
  class t {
    applicationErrorHandler = g(Qe);
    appRef = g(Dr);
    taskService = g(Qt);
    ngZone = g(Fe);
    zonelessEnabled = g(di);
    tracing = g(In, { optional: !0 });
    zoneIsDefined = typeof Zone < 'u' && !!Zone.root.run;
    schedulerTickApplyArgs = [{ data: { __scheduler_tick__: !0 } }];
    subscriptions = new Ie();
    angularZoneId = this.zoneIsDefined ? this.ngZone._inner?.get(Yo) : null;
    scheduleInRootZone =
      !this.zonelessEnabled && this.zoneIsDefined && (g(td, { optional: !0 }) ?? !1);
    cancelScheduledCallback = null;
    useMicrotaskScheduler = !1;
    runningTick = !1;
    pendingRenderTaskId = null;
    constructor() {
      (this.subscriptions.add(
        this.appRef.afterTick.subscribe(() => {
          let n = this.taskService.add();
          if (
            !this.runningTick &&
            (this.cleanup(), !this.zonelessEnabled || this.appRef.includeAllTestViews)
          ) {
            this.taskService.remove(n);
            return;
          }
          (this.switchToMicrotaskScheduler(), this.taskService.remove(n));
        }),
      ),
        this.subscriptions.add(
          this.ngZone.onUnstable.subscribe(() => {
            this.runningTick || this.cleanup();
          }),
        ));
    }
    switchToMicrotaskScheduler() {
      this.ngZone.runOutsideAngular(() => {
        let n = this.taskService.add();
        ((this.useMicrotaskScheduler = !0),
          queueMicrotask(() => {
            ((this.useMicrotaskScheduler = !1), this.taskService.remove(n));
          }));
      });
    }
    notify(n) {
      if (!this.zonelessEnabled && n === 5) return;
      switch (n) {
        case 0: {
          this.appRef.dirtyFlags |= 2;
          break;
        }
        case 3:
        case 2:
        case 4:
        case 5:
        case 1: {
          this.appRef.dirtyFlags |= 4;
          break;
        }
        case 6: {
          this.appRef.dirtyFlags |= 2;
          break;
        }
        case 12: {
          this.appRef.dirtyFlags |= 16;
          break;
        }
        case 13: {
          this.appRef.dirtyFlags |= 2;
          break;
        }
        case 11:
          break;
        default:
          this.appRef.dirtyFlags |= 8;
      }
      if (
        ((this.appRef.tracingSnapshot =
          this.tracing?.snapshot(this.appRef.tracingSnapshot) ?? null),
        !this.shouldScheduleTick())
      )
        return;
      let r = this.useMicrotaskScheduler ? sg : Ku;
      ((this.pendingRenderTaskId = this.taskService.add()),
        this.scheduleInRootZone
          ? (this.cancelScheduledCallback = Zone.root.run(() => r(() => this.tick())))
          : (this.cancelScheduledCallback = this.ngZone.runOutsideAngular(() =>
              r(() => this.tick()),
            )));
    }
    shouldScheduleTick() {
      return !(
        this.appRef.destroyed ||
        this.pendingRenderTaskId !== null ||
        this.runningTick ||
        this.appRef._runningTick ||
        (!this.zonelessEnabled && this.zoneIsDefined && Zone.current.get(Yo + this.angularZoneId))
      );
    }
    tick() {
      if (this.runningTick || this.appRef.destroyed) return;
      if (this.appRef.dirtyFlags === 0) {
        this.cleanup();
        return;
      }
      !this.zonelessEnabled && this.appRef.dirtyFlags & 7 && (this.appRef.dirtyFlags |= 1);
      let n = this.taskService.add();
      try {
        this.ngZone.run(
          () => {
            ((this.runningTick = !0), this.appRef._tick());
          },
          void 0,
          this.schedulerTickApplyArgs,
        );
      } catch (r) {
        this.applicationErrorHandler(r);
      } finally {
        (this.taskService.remove(n), this.cleanup());
      }
    }
    ngOnDestroy() {
      (this.subscriptions.unsubscribe(), this.cleanup());
    }
    cleanup() {
      if (
        ((this.runningTick = !1),
        this.cancelScheduledCallback?.(),
        (this.cancelScheduledCallback = null),
        this.pendingRenderTaskId !== null)
      ) {
        let n = this.pendingRenderTaskId;
        ((this.pendingRenderTaskId = null), this.taskService.remove(n));
      }
    }
    static ɵfac = function (r) {
      return new (r || t)();
    };
    static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
  }
  return t;
})();
function Sv() {
  return [
    { provide: er, useExisting: Iv },
    { provide: Fe, useClass: Qo },
    { provide: di, useValue: !0 },
  ];
}
function Aw() {
  return (typeof $localize < 'u' && $localize.locale) || xi;
}
var nc = new E('', { factory: () => g(nc, { optional: !0, skipSelf: !0 }) || Aw() });
function Q(t) {
  return gp(t);
}
function Tn(t, e) {
  return ys(t, e?.equal);
}
var xw = (t) => t;
function bf(t, e) {
  if (typeof t == 'function') {
    let n = Yl(t, xw, e?.equal);
    return Tv(n, e?.debugName);
  } else {
    let n = Yl(t.source, t.computation, t.equal);
    return Tv(n, t.debugName);
  }
}
function Tv(t, e) {
  let n = t[De],
    r = t;
  return ((r.set = (o) => hp(n, o)), (r.update = (o) => pp(n, o)), (r.asReadonly = ha.bind(t)), r);
}
var xv = Symbol('InputSignalNode#UNSET'),
  Kw = O(m({}, _s), {
    transformFn: void 0,
    applyValueToInputSignal(t, e) {
      zn(t, e);
    },
  });
function Rv(t, e) {
  let n = Object.create(Kw);
  ((n.value = t), (n.transformFn = e?.transform));
  function r() {
    if ((Bn(n), n.value === xv)) {
      let o = null;
      throw new D(-950, o);
    }
    return n.value;
  }
  return ((r[De] = n), r);
}
var oc = class {
  attributeName;
  constructor(e) {
    this.attributeName = e;
  }
  __NG_ELEMENT_ID__ = () => bi(this.attributeName);
  toString() {
    return `HostAttributeToken ${this.attributeName}`;
  }
};
function Mv(t, e) {
  return Rv(t, e);
}
function Jw(t) {
  return Rv(xv, t);
}
var kv = ((Mv.required = Jw), Mv);
var wf = new E(''),
  Xw = new E('');
function Ri(t) {
  return !t.moduleRef;
}
function eI(t) {
  let e = Ri(t) ? t.r3Injector : t.moduleRef.injector,
    n = e.get(Fe);
  return n.run(() => {
    Ri(t) ? t.r3Injector.resolveInjectorInitializers() : t.moduleRef.resolveInjectorInitializers();
    let r = e.get(Qe),
      o;
    if (
      (n.runOutsideAngular(() => {
        o = n.onError.subscribe({ next: r });
      }),
      Ri(t))
    ) {
      let i = () => e.destroy(),
        s = t.platformInjector.get(wf);
      (s.add(i),
        e.onDestroy(() => {
          (o.unsubscribe(), s.delete(i));
        }));
    } else {
      let i = () => t.moduleRef.destroy(),
        s = t.platformInjector.get(wf);
      (s.add(i),
        t.moduleRef.onDestroy(() => {
          (gi(t.allPlatformModules, t.moduleRef), o.unsubscribe(), s.delete(i));
        }));
    }
    return nI(r, n, () => {
      let i = e.get(Qt),
        s = i.add(),
        a = e.get(mf);
      return (
        a.runInitializers(),
        a.donePromise
          .then(() => {
            let c = e.get(nc, xi);
            if ((_v(c || xi), !e.get(Xw, !0)))
              return Ri(t) ? e.get(Dr) : (t.allPlatformModules.push(t.moduleRef), t.moduleRef);
            if (Ri(t)) {
              let u = e.get(Dr);
              return (t.rootComponent !== void 0 && u.bootstrap(t.rootComponent), u);
            } else return (tI?.(t.moduleRef, t.allPlatformModules), t.moduleRef);
          })
          .finally(() => {
            i.remove(s);
          })
      );
    });
  });
}
var tI;
function nI(t, e, n) {
  try {
    let r = n();
    return Sn(r)
      ? r.catch((o) => {
          throw (e.runOutsideAngular(() => t(o)), o);
        })
      : r;
  } catch (r) {
    throw (e.runOutsideAngular(() => t(r)), r);
  }
}
var rc = null;
function rI(t = [], e) {
  return Ge.create({
    name: e,
    providers: [
      { provide: ri, useValue: 'platform' },
      { provide: wf, useValue: new Set([() => (rc = null)]) },
      ...t,
    ],
  });
}
function oI(t = []) {
  if (rc) return rc;
  let e = rI(t);
  return ((rc = e), vv(), iI(e), e);
}
function iI(t) {
  let e = t.get(Va, null);
  _e(t, () => {
    e?.forEach((n) => n());
  });
}
var sI = 1e4;
var u2 = sI - 1e3;
var Mn = (() => {
  class t {
    static __NG_ELEMENT_ID__ = aI;
  }
  return t;
})();
function aI(t) {
  return cI(xe(), L(), (t & 16) === 16);
}
function cI(t, e, n) {
  if (Yt(t) && !n) {
    let r = ct(t.index, e);
    return new Cn(r, r);
  } else if (t.type & 175) {
    let r = e[We];
    return new Cn(r, e);
  }
  return null;
}
var If = class {
    supports(e) {
      return lf(e);
    }
    create(e) {
      return new Sf(e);
    }
  },
  lI = (t, e) => e,
  Sf = class {
    length = 0;
    collection;
    _linkedRecords = null;
    _unlinkedRecords = null;
    _previousItHead = null;
    _itHead = null;
    _itTail = null;
    _additionsHead = null;
    _additionsTail = null;
    _movesHead = null;
    _movesTail = null;
    _removalsHead = null;
    _removalsTail = null;
    _identityChangesHead = null;
    _identityChangesTail = null;
    _trackByFn;
    constructor(e) {
      this._trackByFn = e || lI;
    }
    forEachItem(e) {
      let n;
      for (n = this._itHead; n !== null; n = n._next) e(n);
    }
    forEachOperation(e) {
      let n = this._itHead,
        r = this._removalsHead,
        o = 0,
        i = null;
      for (; n || r;) {
        let s = !r || (n && n.currentIndex < Av(r, o, i)) ? n : r,
          a = Av(s, o, i),
          c = s.currentIndex;
        if (s === r) (o--, (r = r._nextRemoved));
        else if (((n = n._next), s.previousIndex == null)) o++;
        else {
          i || (i = []);
          let l = a - o,
            u = c - o;
          if (l != u) {
            for (let f = 0; f < l; f++) {
              let h = f < i.length ? i[f] : (i[f] = 0),
                v = h + f;
              u <= v && v < l && (i[f] = h + 1);
            }
            let d = s.previousIndex;
            i[d] = u - l;
          }
        }
        a !== c && e(s, a, c);
      }
    }
    forEachPreviousItem(e) {
      let n;
      for (n = this._previousItHead; n !== null; n = n._nextPrevious) e(n);
    }
    forEachAddedItem(e) {
      let n;
      for (n = this._additionsHead; n !== null; n = n._nextAdded) e(n);
    }
    forEachMovedItem(e) {
      let n;
      for (n = this._movesHead; n !== null; n = n._nextMoved) e(n);
    }
    forEachRemovedItem(e) {
      let n;
      for (n = this._removalsHead; n !== null; n = n._nextRemoved) e(n);
    }
    forEachIdentityChange(e) {
      let n;
      for (n = this._identityChangesHead; n !== null; n = n._nextIdentityChange) e(n);
    }
    diff(e) {
      if ((e == null && (e = []), !lf(e))) throw new D(900, !1);
      return this.check(e) ? this : null;
    }
    onDestroy() {}
    check(e) {
      this._reset();
      let n = this._itHead,
        r = !1,
        o,
        i,
        s;
      if (Array.isArray(e)) {
        this.length = e.length;
        for (let a = 0; a < this.length; a++)
          ((i = e[a]),
            (s = this._trackByFn(a, i)),
            n === null || !Object.is(n.trackById, s)
              ? ((n = this._mismatch(n, i, s, a)), (r = !0))
              : (r && (n = this._verifyReinsertion(n, i, s, a)),
                Object.is(n.item, i) || this._addIdentityChange(n, i)),
            (n = n._next));
      } else
        ((o = 0),
          ov(e, (a) => {
            ((s = this._trackByFn(o, a)),
              n === null || !Object.is(n.trackById, s)
                ? ((n = this._mismatch(n, a, s, o)), (r = !0))
                : (r && (n = this._verifyReinsertion(n, a, s, o)),
                  Object.is(n.item, a) || this._addIdentityChange(n, a)),
              (n = n._next),
              o++);
          }),
          (this.length = o));
      return (this._truncate(n), (this.collection = e), this.isDirty);
    }
    get isDirty() {
      return (
        this._additionsHead !== null ||
        this._movesHead !== null ||
        this._removalsHead !== null ||
        this._identityChangesHead !== null
      );
    }
    _reset() {
      if (this.isDirty) {
        let e;
        for (e = this._previousItHead = this._itHead; e !== null; e = e._next)
          e._nextPrevious = e._next;
        for (e = this._additionsHead; e !== null; e = e._nextAdded)
          e.previousIndex = e.currentIndex;
        for (
          this._additionsHead = this._additionsTail = null, e = this._movesHead;
          e !== null;
          e = e._nextMoved
        )
          e.previousIndex = e.currentIndex;
        ((this._movesHead = this._movesTail = null),
          (this._removalsHead = this._removalsTail = null),
          (this._identityChangesHead = this._identityChangesTail = null));
      }
    }
    _mismatch(e, n, r, o) {
      let i;
      return (
        e === null ? (i = this._itTail) : ((i = e._prev), this._remove(e)),
        (e = this._unlinkedRecords === null ? null : this._unlinkedRecords.get(r, null)),
        e !== null
          ? (Object.is(e.item, n) || this._addIdentityChange(e, n), this._reinsertAfter(e, i, o))
          : ((e = this._linkedRecords === null ? null : this._linkedRecords.get(r, o)),
            e !== null
              ? (Object.is(e.item, n) || this._addIdentityChange(e, n), this._moveAfter(e, i, o))
              : (e = this._addAfter(new Tf(n, r), i, o))),
        e
      );
    }
    _verifyReinsertion(e, n, r, o) {
      let i = this._unlinkedRecords === null ? null : this._unlinkedRecords.get(r, null);
      return (
        i !== null
          ? (e = this._reinsertAfter(i, e._prev, o))
          : e.currentIndex != o && ((e.currentIndex = o), this._addToMoves(e, o)),
        e
      );
    }
    _truncate(e) {
      for (; e !== null;) {
        let n = e._next;
        (this._addToRemovals(this._unlink(e)), (e = n));
      }
      (this._unlinkedRecords !== null && this._unlinkedRecords.clear(),
        this._additionsTail !== null && (this._additionsTail._nextAdded = null),
        this._movesTail !== null && (this._movesTail._nextMoved = null),
        this._itTail !== null && (this._itTail._next = null),
        this._removalsTail !== null && (this._removalsTail._nextRemoved = null),
        this._identityChangesTail !== null &&
          (this._identityChangesTail._nextIdentityChange = null));
    }
    _reinsertAfter(e, n, r) {
      this._unlinkedRecords !== null && this._unlinkedRecords.remove(e);
      let o = e._prevRemoved,
        i = e._nextRemoved;
      return (
        o === null ? (this._removalsHead = i) : (o._nextRemoved = i),
        i === null ? (this._removalsTail = o) : (i._prevRemoved = o),
        this._insertAfter(e, n, r),
        this._addToMoves(e, r),
        e
      );
    }
    _moveAfter(e, n, r) {
      return (this._unlink(e), this._insertAfter(e, n, r), this._addToMoves(e, r), e);
    }
    _addAfter(e, n, r) {
      return (
        this._insertAfter(e, n, r),
        this._additionsTail === null
          ? (this._additionsTail = this._additionsHead = e)
          : (this._additionsTail = this._additionsTail._nextAdded = e),
        e
      );
    }
    _insertAfter(e, n, r) {
      let o = n === null ? this._itHead : n._next;
      return (
        (e._next = o),
        (e._prev = n),
        o === null ? (this._itTail = e) : (o._prev = e),
        n === null ? (this._itHead = e) : (n._next = e),
        this._linkedRecords === null && (this._linkedRecords = new ic()),
        this._linkedRecords.put(e),
        (e.currentIndex = r),
        e
      );
    }
    _remove(e) {
      return this._addToRemovals(this._unlink(e));
    }
    _unlink(e) {
      this._linkedRecords !== null && this._linkedRecords.remove(e);
      let n = e._prev,
        r = e._next;
      return (
        n === null ? (this._itHead = r) : (n._next = r),
        r === null ? (this._itTail = n) : (r._prev = n),
        e
      );
    }
    _addToMoves(e, n) {
      return (
        e.previousIndex === n ||
          (this._movesTail === null
            ? (this._movesTail = this._movesHead = e)
            : (this._movesTail = this._movesTail._nextMoved = e)),
        e
      );
    }
    _addToRemovals(e) {
      return (
        this._unlinkedRecords === null && (this._unlinkedRecords = new ic()),
        this._unlinkedRecords.put(e),
        (e.currentIndex = null),
        (e._nextRemoved = null),
        this._removalsTail === null
          ? ((this._removalsTail = this._removalsHead = e), (e._prevRemoved = null))
          : ((e._prevRemoved = this._removalsTail),
            (this._removalsTail = this._removalsTail._nextRemoved = e)),
        e
      );
    }
    _addIdentityChange(e, n) {
      return (
        (e.item = n),
        this._identityChangesTail === null
          ? (this._identityChangesTail = this._identityChangesHead = e)
          : (this._identityChangesTail = this._identityChangesTail._nextIdentityChange = e),
        e
      );
    }
  },
  Tf = class {
    item;
    trackById;
    currentIndex = null;
    previousIndex = null;
    _nextPrevious = null;
    _prev = null;
    _next = null;
    _prevDup = null;
    _nextDup = null;
    _prevRemoved = null;
    _nextRemoved = null;
    _nextAdded = null;
    _nextMoved = null;
    _nextIdentityChange = null;
    constructor(e, n) {
      ((this.item = e), (this.trackById = n));
    }
  },
  Mf = class {
    _head = null;
    _tail = null;
    add(e) {
      this._head === null
        ? ((this._head = this._tail = e), (e._nextDup = null), (e._prevDup = null))
        : ((this._tail._nextDup = e),
          (e._prevDup = this._tail),
          (e._nextDup = null),
          (this._tail = e));
    }
    get(e, n) {
      let r;
      for (r = this._head; r !== null; r = r._nextDup)
        if ((n === null || n <= r.currentIndex) && Object.is(r.trackById, e)) return r;
      return null;
    }
    remove(e) {
      let n = e._prevDup,
        r = e._nextDup;
      return (
        n === null ? (this._head = r) : (n._nextDup = r),
        r === null ? (this._tail = n) : (r._prevDup = n),
        this._head === null
      );
    }
  },
  ic = class {
    map = new Map();
    put(e) {
      let n = e.trackById,
        r = this.map.get(n);
      (r || ((r = new Mf()), this.map.set(n, r)), r.add(e));
    }
    get(e, n) {
      let r = e,
        o = this.map.get(r);
      return o ? o.get(e, n) : null;
    }
    remove(e) {
      let n = e.trackById;
      return (this.map.get(n).remove(e) && this.map.delete(n), e);
    }
    get isEmpty() {
      return this.map.size === 0;
    }
    clear() {
      this.map.clear();
    }
  };
function Av(t, e, n) {
  let r = t.previousIndex;
  if (r === null) return r;
  let o = 0;
  return (n && r < n.length && (o = n[r]), r + e + o);
}
function Nv() {
  return new Nf([new If()]);
}
var Nf = (() => {
  class t {
    factories;
    static ɵprov = _({ token: t, providedIn: 'root', factory: Nv });
    constructor(n) {
      this.factories = n;
    }
    static create(n, r) {
      if (r != null) {
        let o = r.factories.slice();
        n = n.concat(o);
      }
      return new t(n);
    }
    static extend(n) {
      return {
        provide: t,
        useFactory: () => {
          let r = g(t, { optional: !0, skipSelf: !0 });
          return t.create(n, r || Nv());
        },
      };
    }
    find(n) {
      let r = this.factories.find((o) => o.supports(n));
      if (r != null) return r;
      throw new D(901, !1);
    }
  }
  return t;
})();
function Ov(t) {
  let { rootComponent: e, appProviders: n, platformProviders: r, platformRef: o } = t;
  Z(H.BootstrapApplicationStart);
  try {
    let i = o?.injector ?? oI(r),
      s = [Sv(), cg, ...(n || [])],
      a = new _i({ providers: s, parent: i, debugName: '', runEnvironmentInitializers: !1 });
    return eI({ r3Injector: a.injector, platformInjector: i, rootComponent: e });
  } catch (i) {
    return Promise.reject(i);
  } finally {
    Z(H.BootstrapApplicationEnd);
  }
}
function lo(t) {
  return typeof t == 'boolean' ? t : t != null && t !== 'false';
}
var Fv = null;
function dt() {
  return Fv;
}
function xf(t) {
  Fv ??= t;
}
var ki = class {},
  uo = (() => {
    class t {
      historyGo(n) {
        throw new Error('');
      }
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: () => g(Pv), providedIn: 'platform' });
    }
    return t;
  })();
var Pv = (() => {
  class t extends uo {
    _location;
    _history;
    _doc = g(fe);
    constructor() {
      (super(), (this._location = window.location), (this._history = window.history));
    }
    getBaseHrefFromDOM() {
      return dt().getBaseHref(this._doc);
    }
    onPopState(n) {
      let r = dt().getGlobalEventTarget(this._doc, 'window');
      return (r.addEventListener('popstate', n, !1), () => r.removeEventListener('popstate', n));
    }
    onHashChange(n) {
      let r = dt().getGlobalEventTarget(this._doc, 'window');
      return (
        r.addEventListener('hashchange', n, !1),
        () => r.removeEventListener('hashchange', n)
      );
    }
    get href() {
      return this._location.href;
    }
    get protocol() {
      return this._location.protocol;
    }
    get hostname() {
      return this._location.hostname;
    }
    get port() {
      return this._location.port;
    }
    get pathname() {
      return this._location.pathname;
    }
    get search() {
      return this._location.search;
    }
    get hash() {
      return this._location.hash;
    }
    set pathname(n) {
      this._location.pathname = n;
    }
    pushState(n, r, o) {
      this._history.pushState(n, r, o);
    }
    replaceState(n, r, o) {
      this._history.replaceState(n, r, o);
    }
    forward() {
      this._history.forward();
    }
    back() {
      this._history.back();
    }
    historyGo(n = 0) {
      this._history.go(n);
    }
    getState() {
      return this._history.state;
    }
    static ɵfac = function (r) {
      return new (r || t)();
    };
    static ɵprov = _({ token: t, factory: () => new t(), providedIn: 'platform' });
  }
  return t;
})();
function Vv(t, e) {
  return t
    ? e
      ? t.endsWith('/')
        ? e.startsWith('/')
          ? t + e.slice(1)
          : t + e
        : e.startsWith('/')
          ? t + e
          : `${t}/${e}`
      : t
    : e;
}
function Lv(t) {
  let e = t.search(/#|\?|$/);
  return t[e - 1] === '/' ? t.slice(0, e - 1) + t.slice(e) : t;
}
function An(t) {
  return t && t[0] !== '?' ? `?${t}` : t;
}
var fo = (() => {
    class t {
      historyGo(n) {
        throw new Error('');
      }
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: () => g(dI), providedIn: 'root' });
    }
    return t;
  })(),
  uI = new E(''),
  dI = (() => {
    class t extends fo {
      _platformLocation;
      _baseHref;
      _removeListenerFns = [];
      constructor(n, r) {
        (super(),
          (this._platformLocation = n),
          (this._baseHref =
            r ?? this._platformLocation.getBaseHrefFromDOM() ?? g(fe).location?.origin ?? ''));
      }
      ngOnDestroy() {
        for (; this._removeListenerFns.length;) this._removeListenerFns.pop()();
      }
      onPopState(n) {
        this._removeListenerFns.push(
          this._platformLocation.onPopState(n),
          this._platformLocation.onHashChange(n),
        );
      }
      getBaseHref() {
        return this._baseHref;
      }
      prepareExternalUrl(n) {
        return Vv(this._baseHref, n);
      }
      path(n = !1) {
        let r = this._platformLocation.pathname + An(this._platformLocation.search),
          o = this._platformLocation.hash;
        return o && n ? `${r}${o}` : r;
      }
      pushState(n, r, o, i) {
        let s = this.prepareExternalUrl(o + An(i));
        this._platformLocation.pushState(n, r, s);
      }
      replaceState(n, r, o, i) {
        let s = this.prepareExternalUrl(o + An(i));
        this._platformLocation.replaceState(n, r, s);
      }
      forward() {
        this._platformLocation.forward();
      }
      back() {
        this._platformLocation.back();
      }
      getState() {
        return this._platformLocation.getState();
      }
      historyGo(n = 0) {
        this._platformLocation.historyGo?.(n);
      }
      static ɵfac = function (r) {
        return new (r || t)(M(uo), M(uI, 8));
      };
      static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
    }
    return t;
  })();
var ho = (() => {
  class t {
    _subject = new ne();
    _basePath;
    _locationStrategy;
    _urlChangeListeners = [];
    _urlChangeSubscription = null;
    constructor(n) {
      this._locationStrategy = n;
      let r = this._locationStrategy.getBaseHref();
      ((this._basePath = pI(Lv(jv(r)))),
        this._locationStrategy.onPopState((o) => {
          this._subject.next({ url: this.path(!0), pop: !0, state: o.state, type: o.type });
        }));
    }
    ngOnDestroy() {
      (this._urlChangeSubscription?.unsubscribe(), (this._urlChangeListeners = []));
    }
    path(n = !1) {
      return this.normalize(this._locationStrategy.path(n));
    }
    getState() {
      return this._locationStrategy.getState();
    }
    isCurrentPathEqualTo(n, r = '') {
      return this.path() == this.normalize(n + An(r));
    }
    normalize(n) {
      return t.stripTrailingSlash(hI(this._basePath, jv(n)));
    }
    prepareExternalUrl(n) {
      return (n && n[0] !== '/' && (n = '/' + n), this._locationStrategy.prepareExternalUrl(n));
    }
    go(n, r = '', o = null) {
      (this._locationStrategy.pushState(o, '', n, r),
        this._notifyUrlChangeListeners(this.prepareExternalUrl(n + An(r)), o));
    }
    replaceState(n, r = '', o = null) {
      (this._locationStrategy.replaceState(o, '', n, r),
        this._notifyUrlChangeListeners(this.prepareExternalUrl(n + An(r)), o));
    }
    forward() {
      this._locationStrategy.forward();
    }
    back() {
      this._locationStrategy.back();
    }
    historyGo(n = 0) {
      this._locationStrategy.historyGo?.(n);
    }
    onUrlChange(n) {
      return (
        this._urlChangeListeners.push(n),
        (this._urlChangeSubscription ??= this.subscribe((r) => {
          this._notifyUrlChangeListeners(r.url, r.state);
        })),
        () => {
          let r = this._urlChangeListeners.indexOf(n);
          (this._urlChangeListeners.splice(r, 1),
            this._urlChangeListeners.length === 0 &&
              (this._urlChangeSubscription?.unsubscribe(), (this._urlChangeSubscription = null)));
        }
      );
    }
    _notifyUrlChangeListeners(n = '', r) {
      this._urlChangeListeners.forEach((o) => o(n, r));
    }
    subscribe(n, r, o) {
      return this._subject.subscribe({ next: n, error: r ?? void 0, complete: o ?? void 0 });
    }
    static normalizeQueryParams = An;
    static joinWithSlash = Vv;
    static stripTrailingSlash = Lv;
    static ɵfac = function (r) {
      return new (r || t)(M(fo));
    };
    static ɵprov = _({ token: t, factory: () => fI(), providedIn: 'root' });
  }
  return t;
})();
function fI() {
  return new ho(M(fo));
}
function hI(t, e) {
  if (!t || !e.startsWith(t)) return e;
  let n = e.substring(t.length);
  return n === '' || ['/', ';', '?', '#'].includes(n[0]) ? n : e;
}
function jv(t) {
  return t.replace(/\/index\.html$/, '');
}
function pI(t) {
  if (new RegExp('^(https?:)?//').test(t)) {
    let [, n] = t.split(/\/\/[^\/]+/);
    return n;
  }
  return t;
}
var sc = class {
    $implicit;
    ngForOf;
    index;
    count;
    constructor(e, n, r, o) {
      ((this.$implicit = e), (this.ngForOf = n), (this.index = r), (this.count = o));
    }
    get first() {
      return this.index === 0;
    }
    get last() {
      return this.index === this.count - 1;
    }
    get even() {
      return this.index % 2 === 0;
    }
    get odd() {
      return !this.even;
    }
  },
  cc = (() => {
    class t {
      _viewContainer;
      _template;
      _differs;
      set ngForOf(n) {
        ((this._ngForOf = n), (this._ngForOfDirty = !0));
      }
      set ngForTrackBy(n) {
        this._trackByFn = n;
      }
      get ngForTrackBy() {
        return this._trackByFn;
      }
      _ngForOf = null;
      _ngForOfDirty = !0;
      _differ = null;
      _trackByFn;
      constructor(n, r, o) {
        ((this._viewContainer = n), (this._template = r), (this._differs = o));
      }
      set ngForTemplate(n) {
        n && (this._template = n);
      }
      ngDoCheck() {
        if (this._ngForOfDirty) {
          this._ngForOfDirty = !1;
          let n = this._ngForOf;
          !this._differ && n && (this._differ = this._differs.find(n).create(this.ngForTrackBy));
        }
        if (this._differ) {
          let n = this._differ.diff(this._ngForOf);
          n && this._applyChanges(n);
        }
      }
      _applyChanges(n) {
        let r = this._viewContainer;
        n.forEachOperation((o, i, s) => {
          if (o.previousIndex == null)
            r.createEmbeddedView(
              this._template,
              new sc(o.item, this._ngForOf, -1, -1),
              s === null ? void 0 : s,
            );
          else if (s == null) r.remove(i === null ? void 0 : i);
          else if (i !== null) {
            let a = r.get(i);
            (r.move(a, s), Uv(a, o));
          }
        });
        for (let o = 0, i = r.length; o < i; o++) {
          let a = r.get(o).context;
          ((a.index = o), (a.count = i), (a.ngForOf = this._ngForOf));
        }
        n.forEachIdentityChange((o) => {
          let i = r.get(o.currentIndex);
          Uv(i, o);
        });
      }
      static ngTemplateContextGuard(n, r) {
        return !0;
      }
      static ɵfac = function (r) {
        return new (r || t)(j(Xt), j(bn), j(Nf));
      };
      static ɵdir = Re({
        type: t,
        selectors: [['', 'ngFor', '', 'ngForOf', '']],
        inputs: {
          ngForOf: 'ngForOf',
          ngForTrackBy: 'ngForTrackBy',
          ngForTemplate: 'ngForTemplate',
        },
      });
    }
    return t;
  })();
function Uv(t, e) {
  t.context.$implicit = e.item;
}
var Rf = (() => {
    class t {
      _viewContainer;
      _context = new ac();
      _thenTemplateRef = null;
      _elseTemplateRef = null;
      _thenViewRef = null;
      _elseViewRef = null;
      constructor(n, r) {
        ((this._viewContainer = n), (this._thenTemplateRef = r));
      }
      set ngIf(n) {
        ((this._context.$implicit = this._context.ngIf = n), this._updateView());
      }
      set ngIfThen(n) {
        (Bv(n, !1), (this._thenTemplateRef = n), (this._thenViewRef = null), this._updateView());
      }
      set ngIfElse(n) {
        (Bv(n, !1), (this._elseTemplateRef = n), (this._elseViewRef = null), this._updateView());
      }
      _updateView() {
        this._context.$implicit
          ? this._thenViewRef ||
            (this._viewContainer.clear(),
            (this._elseViewRef = null),
            this._thenTemplateRef &&
              (this._thenViewRef = this._viewContainer.createEmbeddedView(
                this._thenTemplateRef,
                this._context,
              )))
          : this._elseViewRef ||
            (this._viewContainer.clear(),
            (this._thenViewRef = null),
            this._elseTemplateRef &&
              (this._elseViewRef = this._viewContainer.createEmbeddedView(
                this._elseTemplateRef,
                this._context,
              )));
      }
      static ngIfUseIfTypeGuard;
      static ngTemplateGuard_ngIf;
      static ngTemplateContextGuard(n, r) {
        return !0;
      }
      static ɵfac = function (r) {
        return new (r || t)(j(Xt), j(bn));
      };
      static ɵdir = Re({
        type: t,
        selectors: [['', 'ngIf', '']],
        inputs: { ngIf: 'ngIf', ngIfThen: 'ngIfThen', ngIfElse: 'ngIfElse' },
      });
    }
    return t;
  })(),
  ac = class {
    $implicit = null;
    ngIf = null;
  };
function Bv(t, e) {
  if (t && !t.createEmbeddedView) throw new D(2020, !1);
}
var Nn = (() => {
  class t {
    static ɵfac = function (r) {
      return new (r || t)();
    };
    static ɵmod = Ot({ type: t });
    static ɵinj = mt({});
  }
  return t;
})();
function Oi(t, e) {
  e = encodeURIComponent(e);
  for (let n of t.split(';')) {
    let r = n.indexOf('='),
      [o, i] = r == -1 ? [n, ''] : [n.slice(0, r), n.slice(r + 1)];
    if (o.trim() === e) return decodeURIComponent(i);
  }
  return null;
}
var Ir = class {};
var Hv = 'browser';
var Fi = class {
    _doc;
    constructor(e) {
      this._doc = e;
    }
    manager;
  },
  lc = (() => {
    class t extends Fi {
      constructor(n) {
        super(n);
      }
      supports(n) {
        return !0;
      }
      addEventListener(n, r, o, i) {
        return (n.addEventListener(r, o, i), () => this.removeEventListener(n, r, o, i));
      }
      removeEventListener(n, r, o, i) {
        return n.removeEventListener(r, o, i);
      }
      static ɵfac = function (r) {
        return new (r || t)(M(fe));
      };
      static ɵprov = _({ token: t, factory: t.ɵfac });
    }
    return t;
  })(),
  fc = new E(''),
  Lf = (() => {
    class t {
      _zone;
      _plugins;
      _eventNameToPlugin = new Map();
      constructor(n, r) {
        ((this._zone = r),
          n.forEach((s) => {
            s.manager = this;
          }));
        let o = n.filter((s) => !(s instanceof lc));
        this._plugins = o.slice().reverse();
        let i = n.find((s) => s instanceof lc);
        i && this._plugins.push(i);
      }
      addEventListener(n, r, o, i) {
        return this._findPluginFor(r).addEventListener(n, r, o, i);
      }
      getZone() {
        return this._zone;
      }
      _findPluginFor(n) {
        let r = this._eventNameToPlugin.get(n);
        if (r) return r;
        if (((r = this._plugins.find((i) => i.supports(n))), !r)) throw new D(5101, !1);
        return (this._eventNameToPlugin.set(n, r), r);
      }
      static ɵfac = function (r) {
        return new (r || t)(M(fc), M(Fe));
      };
      static ɵprov = _({ token: t, factory: t.ɵfac });
    }
    return t;
  })(),
  Of = 'ng-app-id';
function $v(t) {
  for (let e of t) e.remove();
}
function zv(t, e) {
  let n = e.createElement('style');
  return ((n.textContent = t), n);
}
function gI(t, e, n, r) {
  let o = t.head?.querySelectorAll(`style[${Of}="${e}"],link[${Of}="${e}"]`);
  if (o)
    for (let i of o)
      (i.removeAttribute(Of),
        i instanceof HTMLLinkElement
          ? r.set(i.href.slice(i.href.lastIndexOf('/') + 1), { usage: 0, elements: [i] })
          : i.textContent && n.set(i.textContent, { usage: 0, elements: [i] }));
}
function Pf(t, e) {
  let n = e.createElement('link');
  return (n.setAttribute('rel', 'stylesheet'), n.setAttribute('href', t), n);
}
var jf = (() => {
    class t {
      doc;
      appId;
      nonce;
      inline = new Map();
      external = new Map();
      hosts = new Set();
      constructor(n, r, o, i = {}) {
        ((this.doc = n),
          (this.appId = r),
          (this.nonce = o),
          gI(n, r, this.inline, this.external),
          this.hosts.add(n.head));
      }
      addStyles(n, r) {
        for (let o of n) this.addUsage(o, this.inline, zv);
        r?.forEach((o) => this.addUsage(o, this.external, Pf));
      }
      removeStyles(n, r) {
        for (let o of n) this.removeUsage(o, this.inline);
        r?.forEach((o) => this.removeUsage(o, this.external));
      }
      addUsage(n, r, o) {
        let i = r.get(n);
        i
          ? i.usage++
          : r.set(n, {
              usage: 1,
              elements: [...this.hosts].map((s) => this.addElement(s, o(n, this.doc))),
            });
      }
      removeUsage(n, r) {
        let o = r.get(n);
        o && (o.usage--, o.usage <= 0 && ($v(o.elements), r.delete(n)));
      }
      ngOnDestroy() {
        for (let [, { elements: n }] of [...this.inline, ...this.external]) $v(n);
        this.hosts.clear();
      }
      addHost(n) {
        this.hosts.add(n);
        for (let [r, { elements: o }] of this.inline) o.push(this.addElement(n, zv(r, this.doc)));
        for (let [r, { elements: o }] of this.external) o.push(this.addElement(n, Pf(r, this.doc)));
      }
      removeHost(n) {
        this.hosts.delete(n);
      }
      addElement(n, r) {
        return (this.nonce && r.setAttribute('nonce', this.nonce), n.appendChild(r));
      }
      static ɵfac = function (r) {
        return new (r || t)(M(fe), M(ja), M(Ii, 8), M(wi));
      };
      static ɵprov = _({ token: t, factory: t.ɵfac });
    }
    return t;
  })(),
  Ff = {
    svg: 'http://www.w3.org/2000/svg',
    xhtml: 'http://www.w3.org/1999/xhtml',
    xlink: 'http://www.w3.org/1999/xlink',
    xml: 'http://www.w3.org/XML/1998/namespace',
    xmlns: 'http://www.w3.org/2000/xmlns/',
    math: 'http://www.w3.org/1998/Math/MathML',
  },
  Vf = /%COMP%/g;
var Wv = '%COMP%',
  mI = `_nghost-${Wv}`,
  vI = `_ngcontent-${Wv}`,
  yI = !0,
  DI = new E('', { factory: () => yI });
function _I(t) {
  return vI.replace(Vf, t);
}
function EI(t) {
  return mI.replace(Vf, t);
}
function qv(t, e) {
  return e.map((n) => n.replace(Vf, t));
}
var Uf = (() => {
    class t {
      eventManager;
      sharedStylesHost;
      appId;
      removeStylesOnCompDestroy;
      doc;
      ngZone;
      nonce;
      tracingService;
      rendererByCompId = new Map();
      defaultRenderer;
      constructor(n, r, o, i, s, a, c = null, l = null) {
        ((this.eventManager = n),
          (this.sharedStylesHost = r),
          (this.appId = o),
          (this.removeStylesOnCompDestroy = i),
          (this.doc = s),
          (this.ngZone = a),
          (this.nonce = c),
          (this.tracingService = l),
          (this.defaultRenderer = new Pi(n, s, a, this.tracingService)));
      }
      createRenderer(n, r) {
        if (!n || !r) return this.defaultRenderer;
        let o = this.getOrCreateRenderer(n, r);
        return (o instanceof dc ? o.applyToHost(n) : o instanceof Li && o.applyStyles(), o);
      }
      getOrCreateRenderer(n, r) {
        let o = this.rendererByCompId,
          i = o.get(r.id);
        if (!i) {
          let s = this.doc,
            a = this.ngZone,
            c = this.eventManager,
            l = this.sharedStylesHost,
            u = this.removeStylesOnCompDestroy,
            d = this.tracingService;
          switch (r.encapsulation) {
            case Ct.Emulated:
              i = new dc(c, l, r, this.appId, u, s, a, d);
              break;
            case Ct.ShadowDom:
              return new uc(c, n, r, s, a, this.nonce, d, l);
            case Ct.ExperimentalIsolatedShadowDom:
              return new uc(c, n, r, s, a, this.nonce, d);
            default:
              i = new Li(c, l, r, u, s, a, d);
              break;
          }
          o.set(r.id, i);
        }
        return i;
      }
      ngOnDestroy() {
        this.rendererByCompId.clear();
      }
      componentReplaced(n) {
        this.rendererByCompId.delete(n);
      }
      static ɵfac = function (r) {
        return new (r || t)(M(Lf), M(jf), M(ja), M(DI), M(fe), M(Fe), M(Ii), M(In, 8));
      };
      static ɵprov = _({ token: t, factory: t.ɵfac });
    }
    return t;
  })(),
  Pi = class {
    eventManager;
    doc;
    ngZone;
    tracingService;
    data = Object.create(null);
    throwOnSyntheticProps = !0;
    constructor(e, n, r, o) {
      ((this.eventManager = e), (this.doc = n), (this.ngZone = r), (this.tracingService = o));
    }
    destroy() {}
    destroyNode = null;
    createElement(e, n) {
      return n ? this.doc.createElementNS(Ff[n] || n, e) : this.doc.createElement(e);
    }
    createComment(e) {
      return this.doc.createComment(e);
    }
    createText(e) {
      return this.doc.createTextNode(e);
    }
    appendChild(e, n) {
      (Gv(e) ? e.content : e).appendChild(n);
    }
    insertBefore(e, n, r) {
      e && (Gv(e) ? e.content : e).insertBefore(n, r);
    }
    removeChild(e, n) {
      n.remove();
    }
    selectRootElement(e, n) {
      let r = typeof e == 'string' ? this.doc.querySelector(e) : e;
      if (!r) throw new D(-5104, !1);
      return (n || (r.textContent = ''), r);
    }
    parentNode(e) {
      return e.parentNode;
    }
    nextSibling(e) {
      return e.nextSibling;
    }
    setAttribute(e, n, r, o) {
      if (o) {
        n = o + ':' + n;
        let i = Ff[o];
        i ? e.setAttributeNS(i, n, r) : e.setAttribute(n, r);
      } else e.setAttribute(n, r);
    }
    removeAttribute(e, n, r) {
      if (r) {
        let o = Ff[r];
        o ? e.removeAttributeNS(o, n) : e.removeAttribute(`${r}:${n}`);
      } else e.removeAttribute(n);
    }
    addClass(e, n) {
      e.classList.add(n);
    }
    removeClass(e, n) {
      e.classList.remove(n);
    }
    setStyle(e, n, r, o) {
      o & (kt.DashCase | kt.Important)
        ? e.style.setProperty(n, r, o & kt.Important ? 'important' : '')
        : (e.style[n] = r);
    }
    removeStyle(e, n, r) {
      r & kt.DashCase ? e.style.removeProperty(n) : (e.style[n] = '');
    }
    setProperty(e, n, r) {
      e != null && (e[n] = r);
    }
    setValue(e, n) {
      e.nodeValue = n;
    }
    listen(e, n, r, o) {
      if (typeof e == 'string' && ((e = dt().getGlobalEventTarget(this.doc, e)), !e))
        throw new D(5102, !1);
      let i = this.decoratePreventDefault(r);
      return (
        this.tracingService?.wrapEventListener &&
          (i = this.tracingService.wrapEventListener(e, n, i)),
        this.eventManager.addEventListener(e, n, i, o)
      );
    }
    decoratePreventDefault(e) {
      return (n) => {
        if (n === '__ngUnwrap__') return e;
        e(n) === !1 && n.preventDefault();
      };
    }
  };
function Gv(t) {
  return t.tagName === 'TEMPLATE' && t.content !== void 0;
}
var uc = class extends Pi {
    hostEl;
    sharedStylesHost;
    shadowRoot;
    constructor(e, n, r, o, i, s, a, c) {
      (super(e, o, i, a),
        (this.hostEl = n),
        (this.sharedStylesHost = c),
        (this.shadowRoot = n.attachShadow({ mode: 'open' })),
        this.sharedStylesHost && this.sharedStylesHost.addHost(this.shadowRoot));
      let l = r.styles;
      l = qv(r.id, l);
      for (let d of l) {
        let f = document.createElement('style');
        (s && f.setAttribute('nonce', s), (f.textContent = d), this.shadowRoot.appendChild(f));
      }
      let u = r.getExternalStyles?.();
      if (u)
        for (let d of u) {
          let f = Pf(d, o);
          (s && f.setAttribute('nonce', s), this.shadowRoot.appendChild(f));
        }
    }
    nodeOrShadowRoot(e) {
      return e === this.hostEl ? this.shadowRoot : e;
    }
    appendChild(e, n) {
      return super.appendChild(this.nodeOrShadowRoot(e), n);
    }
    insertBefore(e, n, r) {
      return super.insertBefore(this.nodeOrShadowRoot(e), n, r);
    }
    removeChild(e, n) {
      return super.removeChild(null, n);
    }
    parentNode(e) {
      return this.nodeOrShadowRoot(super.parentNode(this.nodeOrShadowRoot(e)));
    }
    destroy() {
      this.sharedStylesHost && this.sharedStylesHost.removeHost(this.shadowRoot);
    }
  },
  Li = class extends Pi {
    sharedStylesHost;
    removeStylesOnCompDestroy;
    styles;
    styleUrls;
    constructor(e, n, r, o, i, s, a, c) {
      (super(e, i, s, a), (this.sharedStylesHost = n), (this.removeStylesOnCompDestroy = o));
      let l = r.styles;
      ((this.styles = c ? qv(c, l) : l), (this.styleUrls = r.getExternalStyles?.(c)));
    }
    applyStyles() {
      this.sharedStylesHost.addStyles(this.styles, this.styleUrls);
    }
    destroy() {
      this.removeStylesOnCompDestroy &&
        ur.size === 0 &&
        this.sharedStylesHost.removeStyles(this.styles, this.styleUrls);
    }
  },
  dc = class extends Li {
    contentAttr;
    hostAttr;
    constructor(e, n, r, o, i, s, a, c) {
      let l = o + '-' + r.id;
      (super(e, n, r, i, s, a, c, l), (this.contentAttr = _I(l)), (this.hostAttr = EI(l)));
    }
    applyToHost(e) {
      (this.applyStyles(), this.setAttribute(e, this.hostAttr, ''));
    }
    createElement(e, n) {
      let r = super.createElement(e, n);
      return (super.setAttribute(r, this.contentAttr, ''), r);
    }
  };
var hc = class t extends ki {
    supportsDOMEvents = !0;
    static makeCurrent() {
      xf(new t());
    }
    onAndCancel(e, n, r, o) {
      return (
        e.addEventListener(n, r, o),
        () => {
          e.removeEventListener(n, r, o);
        }
      );
    }
    dispatchEvent(e, n) {
      e.dispatchEvent(n);
    }
    remove(e) {
      e.remove();
    }
    createElement(e, n) {
      return ((n = n || this.getDefaultDocument()), n.createElement(e));
    }
    createHtmlDocument() {
      return document.implementation.createHTMLDocument('fakeTitle');
    }
    getDefaultDocument() {
      return document;
    }
    isElementNode(e) {
      return e.nodeType === Node.ELEMENT_NODE;
    }
    isShadowRoot(e) {
      return e instanceof DocumentFragment;
    }
    getGlobalEventTarget(e, n) {
      return n === 'window' ? window : n === 'document' ? e : n === 'body' ? e.body : null;
    }
    getBaseHref(e) {
      let n = CI();
      return n == null ? null : bI(n);
    }
    resetBaseElement() {
      ji = null;
    }
    getUserAgent() {
      return window.navigator.userAgent;
    }
    getCookie(e) {
      return Oi(document.cookie, e);
    }
  },
  ji = null;
function CI() {
  return ((ji = ji || document.head.querySelector('base')), ji ? ji.getAttribute('href') : null);
}
function bI(t) {
  return new URL(t, document.baseURI).pathname;
}
var wI = (() => {
    class t {
      build() {
        return new XMLHttpRequest();
      }
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: t.ɵfac });
    }
    return t;
  })(),
  Zv = ['alt', 'control', 'meta', 'shift'],
  II = {
    '\b': 'Backspace',
    '	': 'Tab',
    '\x7F': 'Delete',
    '\x1B': 'Escape',
    Del: 'Delete',
    Esc: 'Escape',
    Left: 'ArrowLeft',
    Right: 'ArrowRight',
    Up: 'ArrowUp',
    Down: 'ArrowDown',
    Menu: 'ContextMenu',
    Scroll: 'ScrollLock',
    Win: 'OS',
  },
  SI = {
    alt: (t) => t.altKey,
    control: (t) => t.ctrlKey,
    meta: (t) => t.metaKey,
    shift: (t) => t.shiftKey,
  },
  Yv = (() => {
    class t extends Fi {
      constructor(n) {
        super(n);
      }
      supports(n) {
        return t.parseEventName(n) != null;
      }
      addEventListener(n, r, o, i) {
        let s = t.parseEventName(r),
          a = t.eventCallback(s.fullKey, o, this.manager.getZone());
        return this.manager
          .getZone()
          .runOutsideAngular(() => dt().onAndCancel(n, s.domEventName, a, i));
      }
      static parseEventName(n) {
        let r = n.toLowerCase().split('.'),
          o = r.shift();
        if (r.length === 0 || !(o === 'keydown' || o === 'keyup')) return null;
        let i = t._normalizeKey(r.pop()),
          s = '',
          a = r.indexOf('code');
        if (
          (a > -1 && (r.splice(a, 1), (s = 'code.')),
          Zv.forEach((l) => {
            let u = r.indexOf(l);
            u > -1 && (r.splice(u, 1), (s += l + '.'));
          }),
          (s += i),
          r.length != 0 || i.length === 0)
        )
          return null;
        let c = {};
        return ((c.domEventName = o), (c.fullKey = s), c);
      }
      static matchEventFullKeyCode(n, r) {
        let o = II[n.key] || n.key,
          i = '';
        return (
          r.indexOf('code.') > -1 && ((o = n.code), (i = 'code.')),
          o == null || !o
            ? !1
            : ((o = o.toLowerCase()),
              o === ' ' ? (o = 'space') : o === '.' && (o = 'dot'),
              Zv.forEach((s) => {
                if (s !== o) {
                  let a = SI[s];
                  a(n) && (i += s + '.');
                }
              }),
              (i += o),
              i === r)
        );
      }
      static eventCallback(n, r, o) {
        return (i) => {
          t.matchEventFullKeyCode(i, n) && o.runGuarded(() => r(i));
        };
      }
      static _normalizeKey(n) {
        return n === 'esc' ? 'escape' : n;
      }
      static ɵfac = function (r) {
        return new (r || t)(M(fe));
      };
      static ɵprov = _({ token: t, factory: t.ɵfac });
    }
    return t;
  })();
async function Bf(t, e, n) {
  let r = m({ rootComponent: t }, TI(e, n));
  return Ov(r);
}
function TI(t, e) {
  return {
    platformRef: e?.platformRef,
    appProviders: [...RI, ...(t?.providers ?? [])],
    platformProviders: xI,
  };
}
function MI() {
  hc.makeCurrent();
}
function AI() {
  return new At();
}
function NI() {
  return (zd(document), document);
}
var xI = [
  { provide: wi, useValue: Hv },
  { provide: Va, useValue: MI, multi: !0 },
  { provide: fe, useFactory: NI },
];
var RI = [
  { provide: ri, useValue: 'root' },
  { provide: At, useFactory: AI },
  { provide: fc, useClass: lc, multi: !0 },
  { provide: fc, useClass: Yv, multi: !0 },
  Uf,
  jf,
  Lf,
  { provide: dr, useExisting: Uf },
  { provide: Ir, useClass: wI },
  [],
];
var Pt = class t {
  headers;
  normalizedNames = new Map();
  lazyInit;
  lazyUpdate = null;
  constructor(e) {
    e
      ? typeof e == 'string'
        ? (this.lazyInit = () => {
            ((this.headers = new Map()),
              e
                .split(
                  `
`,
                )
                .forEach((n) => {
                  let r = n.indexOf(':');
                  if (r > 0) {
                    let o = n.slice(0, r),
                      i = n.slice(r + 1).trim();
                    this.addHeaderEntry(o, i);
                  }
                }));
          })
        : typeof Headers < 'u' && e instanceof Headers
          ? ((this.headers = new Map()),
            e.forEach((n, r) => {
              this.addHeaderEntry(r, n);
            }))
          : (this.lazyInit = () => {
              ((this.headers = new Map()),
                Object.entries(e).forEach(([n, r]) => {
                  this.setHeaderEntries(n, r);
                }));
            })
      : (this.headers = new Map());
  }
  has(e) {
    return (this.init(), this.headers.has(e.toLowerCase()));
  }
  get(e) {
    this.init();
    let n = this.headers.get(e.toLowerCase());
    return n && n.length > 0 ? n[0] : null;
  }
  keys() {
    return (this.init(), Array.from(this.normalizedNames.values()));
  }
  getAll(e) {
    return (this.init(), this.headers.get(e.toLowerCase()) || null);
  }
  append(e, n) {
    return this.clone({ name: e, value: n, op: 'a' });
  }
  set(e, n) {
    return this.clone({ name: e, value: n, op: 's' });
  }
  delete(e, n) {
    return this.clone({ name: e, value: n, op: 'd' });
  }
  maybeSetNormalizedName(e, n) {
    this.normalizedNames.has(n) || this.normalizedNames.set(n, e);
  }
  init() {
    this.lazyInit &&
      (this.lazyInit instanceof t ? this.copyFrom(this.lazyInit) : this.lazyInit(),
      (this.lazyInit = null),
      this.lazyUpdate &&
        (this.lazyUpdate.forEach((e) => this.applyUpdate(e)), (this.lazyUpdate = null)));
  }
  copyFrom(e) {
    (e.init(),
      Array.from(e.headers.keys()).forEach((n) => {
        (this.headers.set(n, e.headers.get(n)),
          this.normalizedNames.set(n, e.normalizedNames.get(n)));
      }));
  }
  clone(e) {
    let n = new t();
    return (
      (n.lazyInit = this.lazyInit && this.lazyInit instanceof t ? this.lazyInit : this),
      (n.lazyUpdate = (this.lazyUpdate || []).concat([e])),
      n
    );
  }
  applyUpdate(e) {
    let n = e.name.toLowerCase();
    switch (e.op) {
      case 'a':
      case 's':
        let r = e.value;
        if ((typeof r == 'string' && (r = [r]), r.length === 0)) return;
        this.maybeSetNormalizedName(e.name, n);
        let o = (e.op === 'a' ? this.headers.get(n) : void 0) || [];
        (o.push(...r), this.headers.set(n, o));
        break;
      case 'd':
        let i = e.value;
        if (!i) (this.headers.delete(n), this.normalizedNames.delete(n));
        else {
          let s = this.headers.get(n);
          if (!s) return;
          ((s = s.filter((a) => i.indexOf(a) === -1)),
            s.length === 0
              ? (this.headers.delete(n), this.normalizedNames.delete(n))
              : this.headers.set(n, s));
        }
        break;
    }
  }
  addHeaderEntry(e, n) {
    let r = e.toLowerCase();
    (this.maybeSetNormalizedName(e, r),
      this.headers.has(r) ? this.headers.get(r).push(n) : this.headers.set(r, [n]));
  }
  setHeaderEntries(e, n) {
    let r = (Array.isArray(n) ? n : [n]).map((i) => i.toString()),
      o = e.toLowerCase();
    (this.headers.set(o, r), this.maybeSetNormalizedName(e, o));
  }
  forEach(e) {
    (this.init(),
      Array.from(this.normalizedNames.keys()).forEach((n) =>
        e(this.normalizedNames.get(n), this.headers.get(n)),
      ));
  }
};
var mc = class {
    map = new Map();
    set(e, n) {
      return (this.map.set(e, n), this);
    }
    get(e) {
      return (this.map.has(e) || this.map.set(e, e.defaultValue()), this.map.get(e));
    }
    delete(e) {
      return (this.map.delete(e), this);
    }
    has(e) {
      return this.map.has(e);
    }
    keys() {
      return this.map.keys();
    }
  },
  vc = class {
    encodeKey(e) {
      return Qv(e);
    }
    encodeValue(e) {
      return Qv(e);
    }
    decodeKey(e) {
      return decodeURIComponent(e);
    }
    decodeValue(e) {
      return decodeURIComponent(e);
    }
  };
function kI(t, e) {
  let n = new Map();
  return (
    t.length > 0 &&
      t
        .replace(/^\?/, '')
        .split('&')
        .forEach((o) => {
          let i = o.indexOf('='),
            [s, a] =
              i == -1
                ? [e.decodeKey(o), '']
                : [e.decodeKey(o.slice(0, i)), e.decodeValue(o.slice(i + 1))],
            c = n.get(s) || [];
          (c.push(a), n.set(s, c));
        }),
    n
  );
}
var OI = /%(\d[a-f0-9])/gi,
  FI = { 40: '@', '3A': ':', 24: '$', '2C': ',', '3B': ';', '3D': '=', '3F': '?', '2F': '/' };
function Qv(t) {
  return encodeURIComponent(t).replace(OI, (e, n) => FI[n] ?? e);
}
function pc(t) {
  return `${t}`;
}
var nn = class t {
  map;
  encoder;
  updates = null;
  cloneFrom = null;
  constructor(e = {}) {
    if (((this.encoder = e.encoder || new vc()), e.fromString)) {
      if (e.fromObject) throw new D(2805, !1);
      this.map = kI(e.fromString, this.encoder);
    } else
      e.fromObject
        ? ((this.map = new Map()),
          Object.keys(e.fromObject).forEach((n) => {
            let r = e.fromObject[n],
              o = Array.isArray(r) ? r.map(pc) : [pc(r)];
            this.map.set(n, o);
          }))
        : (this.map = null);
  }
  has(e) {
    return (this.init(), this.map.has(e));
  }
  get(e) {
    this.init();
    let n = this.map.get(e);
    return n ? n[0] : null;
  }
  getAll(e) {
    return (this.init(), this.map.get(e) || null);
  }
  keys() {
    return (this.init(), Array.from(this.map.keys()));
  }
  append(e, n) {
    return this.clone({ param: e, value: n, op: 'a' });
  }
  appendAll(e) {
    let n = [];
    return (
      Object.keys(e).forEach((r) => {
        let o = e[r];
        Array.isArray(o)
          ? o.forEach((i) => {
              n.push({ param: r, value: i, op: 'a' });
            })
          : n.push({ param: r, value: o, op: 'a' });
      }),
      this.clone(n)
    );
  }
  set(e, n) {
    return this.clone({ param: e, value: n, op: 's' });
  }
  delete(e, n) {
    return this.clone({ param: e, value: n, op: 'd' });
  }
  toString() {
    return (
      this.init(),
      this.keys()
        .map((e) => {
          let n = this.encoder.encodeKey(e);
          return this.map
            .get(e)
            .map((r) => n + '=' + this.encoder.encodeValue(r))
            .join('&');
        })
        .filter((e) => e !== '')
        .join('&')
    );
  }
  clone(e) {
    let n = new t({ encoder: this.encoder });
    return (
      (n.cloneFrom = this.cloneFrom || this),
      (n.updates = (this.updates || []).concat(e)),
      n
    );
  }
  init() {
    (this.map === null && (this.map = new Map()),
      this.cloneFrom !== null &&
        (this.cloneFrom.init(),
        this.cloneFrom.keys().forEach((e) => this.map.set(e, this.cloneFrom.map.get(e))),
        this.updates.forEach((e) => {
          switch (e.op) {
            case 'a':
            case 's':
              let n = (e.op === 'a' ? this.map.get(e.param) : void 0) || [];
              (n.push(pc(e.value)), this.map.set(e.param, n));
              break;
            case 'd':
              if (e.value !== void 0) {
                let r = this.map.get(e.param) || [],
                  o = r.indexOf(pc(e.value));
                (o !== -1 && r.splice(o, 1),
                  r.length > 0 ? this.map.set(e.param, r) : this.map.delete(e.param));
              } else {
                this.map.delete(e.param);
                break;
              }
          }
        }),
        (this.cloneFrom = this.updates = null)));
  }
};
function PI(t) {
  switch (t) {
    case 'DELETE':
    case 'GET':
    case 'HEAD':
    case 'OPTIONS':
    case 'JSONP':
      return !1;
    default:
      return !0;
  }
}
function Kv(t) {
  return typeof ArrayBuffer < 'u' && t instanceof ArrayBuffer;
}
function Jv(t) {
  return typeof Blob < 'u' && t instanceof Blob;
}
function Xv(t) {
  return typeof FormData < 'u' && t instanceof FormData;
}
function LI(t) {
  return typeof URLSearchParams < 'u' && t instanceof URLSearchParams;
}
var Vi = 'Content-Type',
  yc = 'Accept',
  ey = 'text/plain',
  ty = 'application/json',
  ny = `${ty}, ${ey}, */*`,
  po = class t {
    url;
    body = null;
    headers;
    context;
    reportProgress = !1;
    withCredentials = !1;
    credentials;
    keepalive = !1;
    cache;
    priority;
    mode;
    redirect;
    referrer;
    integrity;
    referrerPolicy;
    responseType = 'json';
    method;
    params;
    urlWithParams;
    transferCache;
    timeout;
    constructor(e, n, r, o) {
      ((this.url = n), (this.method = e.toUpperCase()));
      let i;
      if ((PI(this.method) || o ? ((this.body = r !== void 0 ? r : null), (i = o)) : (i = r), i)) {
        if (
          ((this.reportProgress = !!i.reportProgress),
          (this.withCredentials = !!i.withCredentials),
          (this.keepalive = !!i.keepalive),
          i.responseType && (this.responseType = i.responseType),
          i.headers && (this.headers = i.headers),
          i.context && (this.context = i.context),
          i.params && (this.params = i.params),
          i.priority && (this.priority = i.priority),
          i.cache && (this.cache = i.cache),
          i.credentials && (this.credentials = i.credentials),
          typeof i.timeout == 'number')
        ) {
          if (i.timeout < 1 || !Number.isInteger(i.timeout)) throw new D(2822, '');
          this.timeout = i.timeout;
        }
        (i.mode && (this.mode = i.mode),
          i.redirect && (this.redirect = i.redirect),
          i.integrity && (this.integrity = i.integrity),
          i.referrer !== void 0 && (this.referrer = i.referrer),
          i.referrerPolicy && (this.referrerPolicy = i.referrerPolicy),
          (this.transferCache = i.transferCache));
      }
      if (((this.headers ??= new Pt()), (this.context ??= new mc()), !this.params))
        ((this.params = new nn()), (this.urlWithParams = n));
      else {
        let s = this.params.toString();
        if (s.length === 0) this.urlWithParams = n;
        else {
          let a = n.indexOf('?'),
            c = a === -1 ? '?' : a < n.length - 1 ? '&' : '';
          this.urlWithParams = n + c + s;
        }
      }
    }
    serializeBody() {
      return this.body === null
        ? null
        : typeof this.body == 'string' ||
            Kv(this.body) ||
            Jv(this.body) ||
            Xv(this.body) ||
            LI(this.body)
          ? this.body
          : this.body instanceof nn
            ? this.body.toString()
            : typeof this.body == 'object' ||
                typeof this.body == 'boolean' ||
                Array.isArray(this.body)
              ? JSON.stringify(this.body)
              : this.body.toString();
    }
    detectContentTypeHeader() {
      return this.body === null || Xv(this.body)
        ? null
        : Jv(this.body)
          ? this.body.type || null
          : Kv(this.body)
            ? null
            : typeof this.body == 'string'
              ? ey
              : this.body instanceof nn
                ? 'application/x-www-form-urlencoded;charset=UTF-8'
                : typeof this.body == 'object' ||
                    typeof this.body == 'number' ||
                    typeof this.body == 'boolean'
                  ? ty
                  : null;
    }
    clone(e = {}) {
      let n = e.method || this.method,
        r = e.url || this.url,
        o = e.responseType || this.responseType,
        i = e.keepalive ?? this.keepalive,
        s = e.priority || this.priority,
        a = e.cache || this.cache,
        c = e.mode || this.mode,
        l = e.redirect || this.redirect,
        u = e.credentials || this.credentials,
        d = e.referrer ?? this.referrer,
        f = e.integrity || this.integrity,
        h = e.referrerPolicy || this.referrerPolicy,
        v = e.transferCache ?? this.transferCache,
        w = e.timeout ?? this.timeout,
        C = e.body !== void 0 ? e.body : this.body,
        I = e.withCredentials ?? this.withCredentials,
        X = e.reportProgress ?? this.reportProgress,
        we = e.headers || this.headers,
        oe = e.params || this.params,
        cn = e.context ?? this.context;
      return (
        e.setHeaders !== void 0 &&
          (we = Object.keys(e.setHeaders).reduce((ln, Ht) => ln.set(Ht, e.setHeaders[Ht]), we)),
        e.setParams &&
          (oe = Object.keys(e.setParams).reduce((ln, Ht) => ln.set(Ht, e.setParams[Ht]), oe)),
        new t(n, r, C, {
          params: oe,
          headers: we,
          context: cn,
          reportProgress: X,
          responseType: o,
          withCredentials: I,
          transferCache: v,
          keepalive: i,
          cache: a,
          priority: s,
          timeout: w,
          mode: c,
          redirect: l,
          credentials: u,
          referrer: d,
          integrity: f,
          referrerPolicy: h,
        })
      );
    }
  },
  rn = (function (t) {
    return (
      (t[(t.Sent = 0)] = 'Sent'),
      (t[(t.UploadProgress = 1)] = 'UploadProgress'),
      (t[(t.ResponseHeader = 2)] = 'ResponseHeader'),
      (t[(t.DownloadProgress = 3)] = 'DownloadProgress'),
      (t[(t.Response = 4)] = 'Response'),
      (t[(t.User = 5)] = 'User'),
      t
    );
  })(rn || {}),
  go = class {
    headers;
    status;
    statusText;
    url;
    ok;
    type;
    redirected;
    responseType;
    constructor(e, n = 200, r = 'OK') {
      ((this.headers = e.headers || new Pt()),
        (this.status = e.status !== void 0 ? e.status : n),
        (this.statusText = e.statusText || r),
        (this.url = e.url || null),
        (this.redirected = e.redirected),
        (this.responseType = e.responseType),
        (this.ok = this.status >= 200 && this.status < 300));
    }
  },
  Ui = class t extends go {
    constructor(e = {}) {
      super(e);
    }
    type = rn.ResponseHeader;
    clone(e = {}) {
      return new t({
        headers: e.headers || this.headers,
        status: e.status !== void 0 ? e.status : this.status,
        statusText: e.statusText || this.statusText,
        url: e.url || this.url || void 0,
      });
    }
  },
  mo = class t extends go {
    body;
    constructor(e = {}) {
      (super(e), (this.body = e.body !== void 0 ? e.body : null));
    }
    type = rn.Response;
    clone(e = {}) {
      return new t({
        body: e.body !== void 0 ? e.body : this.body,
        headers: e.headers || this.headers,
        status: e.status !== void 0 ? e.status : this.status,
        statusText: e.statusText || this.statusText,
        url: e.url || this.url || void 0,
        redirected: e.redirected ?? this.redirected,
        responseType: e.responseType ?? this.responseType,
      });
    }
  },
  Ft = class extends go {
    name = 'HttpErrorResponse';
    message;
    error;
    ok = !1;
    constructor(e) {
      (super(e, 0, 'Unknown Error'),
        this.status >= 200 && this.status < 300
          ? (this.message = `Http failure during parsing for ${e.url || '(unknown url)'}`)
          : (this.message = `Http failure response for ${e.url || '(unknown url)'}: ${e.status} ${e.statusText}`),
        (this.error = e.error || null));
    }
  },
  ry = 200,
  jI = 204;
var VI = /^\)\]\}',?\n/,
  oy = new E(''),
  gc = (() => {
    class t {
      fetchImpl = g($f, { optional: !0 })?.fetch ?? ((...n) => globalThis.fetch(...n));
      ngZone = g(Fe);
      destroyRef = g(ut);
      handle(n) {
        return new B((r) => {
          let o = new AbortController();
          this.doRequest(n, o.signal, r).then(zf, (s) => r.error(new Ft({ error: s })));
          let i;
          return (
            n.timeout &&
              (i = this.ngZone.runOutsideAngular(() =>
                setTimeout(() => {
                  o.signal.aborted || o.abort(new DOMException('signal timed out', 'TimeoutError'));
                }, n.timeout),
              )),
            () => {
              (i !== void 0 && clearTimeout(i), o.abort());
            }
          );
        });
      }
      async doRequest(n, r, o) {
        let i = this.createRequestInit(n),
          s;
        try {
          let w = this.ngZone.runOutsideAngular(() =>
            this.fetchImpl(n.urlWithParams, m({ signal: r }, i)),
          );
          (UI(w), o.next({ type: rn.Sent }), (s = await w));
        } catch (w) {
          o.error(
            new Ft({
              error: w,
              status: w.status ?? 0,
              statusText: w.statusText,
              url: n.urlWithParams,
              headers: w.headers,
            }),
          );
          return;
        }
        let a = new Pt(s.headers),
          c = s.statusText,
          l = s.url || n.urlWithParams,
          u = s.status,
          d = null;
        if (
          (n.reportProgress && o.next(new Ui({ headers: a, status: u, statusText: c, url: l })),
          s.body)
        ) {
          let w = s.headers.get('content-length'),
            C = [],
            I = s.body.getReader(),
            X = 0,
            we,
            oe,
            cn = typeof Zone < 'u' && Zone.current,
            ln = !1;
          if (
            (await this.ngZone.runOutsideAngular(async () => {
              for (;;) {
                if (this.destroyRef.destroyed) {
                  (await I.cancel(), (ln = !0));
                  break;
                }
                let { done: Po, value: Al } = await I.read();
                if (Po) break;
                if ((C.push(Al), (X += Al.length), n.reportProgress)) {
                  oe =
                    n.responseType === 'text'
                      ? (oe ?? '') + (we ??= new TextDecoder()).decode(Al, { stream: !0 })
                      : void 0;
                  let Nh = () =>
                    o.next({
                      type: rn.DownloadProgress,
                      total: w ? +w : void 0,
                      loaded: X,
                      partialText: oe,
                    });
                  cn ? cn.run(Nh) : Nh();
                }
              }
            }),
            ln)
          ) {
            o.complete();
            return;
          }
          let Ht = this.concatChunks(C, X);
          try {
            let Po = s.headers.get(Vi) ?? '';
            d = this.parseBody(n, Ht, Po, u);
          } catch (Po) {
            o.error(
              new Ft({
                error: Po,
                headers: new Pt(s.headers),
                status: s.status,
                statusText: s.statusText,
                url: s.url || n.urlWithParams,
              }),
            );
            return;
          }
        }
        u === 0 && (u = d ? ry : 0);
        let f = u >= 200 && u < 300,
          h = s.redirected,
          v = s.type;
        f
          ? (o.next(
              new mo({
                body: d,
                headers: a,
                status: u,
                statusText: c,
                url: l,
                redirected: h,
                responseType: v,
              }),
            ),
            o.complete())
          : o.error(
              new Ft({
                error: d,
                headers: a,
                status: u,
                statusText: c,
                url: l,
                redirected: h,
                responseType: v,
              }),
            );
      }
      parseBody(n, r, o, i) {
        switch (n.responseType) {
          case 'json':
            let s = new TextDecoder().decode(r).replace(VI, '');
            if (s === '') return null;
            try {
              return JSON.parse(s);
            } catch (a) {
              if (i < 200 || i >= 300) return s;
              throw a;
            }
          case 'text':
            return new TextDecoder().decode(r);
          case 'blob':
            return new Blob([r], { type: o });
          case 'arraybuffer':
            return r.buffer;
        }
      }
      createRequestInit(n) {
        let r = {},
          o;
        if (
          ((o = n.credentials),
          n.withCredentials && (o = 'include'),
          n.headers.forEach((i, s) => (r[i] = s.join(','))),
          n.headers.has(yc) || (r[yc] = ny),
          !n.headers.has(Vi))
        ) {
          let i = n.detectContentTypeHeader();
          i !== null && (r[Vi] = i);
        }
        return {
          body: n.serializeBody(),
          method: n.method,
          headers: r,
          credentials: o,
          keepalive: n.keepalive,
          cache: n.cache,
          priority: n.priority,
          mode: n.mode,
          redirect: n.redirect,
          referrer: n.referrer,
          integrity: n.integrity,
          referrerPolicy: n.referrerPolicy,
        };
      }
      concatChunks(n, r) {
        let o = new Uint8Array(r),
          i = 0;
        for (let s of n) (o.set(s, i), (i += s.length));
        return o;
      }
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: t.ɵfac });
    }
    return t;
  })(),
  $f = class {};
function zf() {}
function UI(t) {
  t.then(zf, zf);
}
var BI = /^\)\]\}',?\n/;
var Gf = (() => {
  class t {
    xhrFactory;
    tracingService = g(In, { optional: !0 });
    constructor(n) {
      this.xhrFactory = n;
    }
    maybePropagateTrace(n) {
      return this.tracingService?.propagate ? this.tracingService.propagate(n) : n;
    }
    handle(n) {
      if (n.method === 'JSONP') throw new D(-2800, !1);
      let r = this.xhrFactory;
      return V(null).pipe(
        He(
          () =>
            new B((i) => {
              let s = r.build();
              if (
                (s.open(n.method, n.urlWithParams),
                n.withCredentials && (s.withCredentials = !0),
                n.headers.forEach((C, I) => s.setRequestHeader(C, I.join(','))),
                n.headers.has(yc) || s.setRequestHeader(yc, ny),
                !n.headers.has(Vi))
              ) {
                let C = n.detectContentTypeHeader();
                C !== null && s.setRequestHeader(Vi, C);
              }
              if ((n.timeout && (s.timeout = n.timeout), n.responseType)) {
                let C = n.responseType.toLowerCase();
                s.responseType = C !== 'json' ? C : 'text';
              }
              let a = n.serializeBody(),
                c = null,
                l = () => {
                  if (c !== null) return c;
                  let C = s.statusText || 'OK',
                    I = new Pt(s.getAllResponseHeaders()),
                    X = s.responseURL || n.url;
                  return ((c = new Ui({ headers: I, status: s.status, statusText: C, url: X })), c);
                },
                u = this.maybePropagateTrace(() => {
                  let { headers: C, status: I, statusText: X, url: we } = l(),
                    oe = null;
                  (I !== jI && (oe = typeof s.response > 'u' ? s.responseText : s.response),
                    I === 0 && (I = oe ? ry : 0));
                  let cn = I >= 200 && I < 300;
                  if (n.responseType === 'json' && typeof oe == 'string') {
                    let ln = oe;
                    oe = oe.replace(BI, '');
                    try {
                      oe = oe !== '' ? JSON.parse(oe) : null;
                    } catch (Ht) {
                      ((oe = ln), cn && ((cn = !1), (oe = { error: Ht, text: oe })));
                    }
                  }
                  cn
                    ? (i.next(
                        new mo({
                          body: oe,
                          headers: C,
                          status: I,
                          statusText: X,
                          url: we || void 0,
                        }),
                      ),
                      i.complete())
                    : i.error(
                        new Ft({
                          error: oe,
                          headers: C,
                          status: I,
                          statusText: X,
                          url: we || void 0,
                        }),
                      );
                }),
                d = this.maybePropagateTrace((C) => {
                  let { url: I } = l(),
                    X = new Ft({
                      error: C,
                      status: s.status || 0,
                      statusText: s.statusText || 'Unknown Error',
                      url: I || void 0,
                    });
                  i.error(X);
                }),
                f = d;
              n.timeout &&
                (f = this.maybePropagateTrace((C) => {
                  let { url: I } = l(),
                    X = new Ft({
                      error: new DOMException('Request timed out', 'TimeoutError'),
                      status: s.status || 0,
                      statusText: s.statusText || 'Request timeout',
                      url: I || void 0,
                    });
                  i.error(X);
                }));
              let h = !1,
                v = this.maybePropagateTrace((C) => {
                  h || (i.next(l()), (h = !0));
                  let I = { type: rn.DownloadProgress, loaded: C.loaded };
                  (C.lengthComputable && (I.total = C.total),
                    n.responseType === 'text' && s.responseText && (I.partialText = s.responseText),
                    i.next(I));
                }),
                w = this.maybePropagateTrace((C) => {
                  let I = { type: rn.UploadProgress, loaded: C.loaded };
                  (C.lengthComputable && (I.total = C.total), i.next(I));
                });
              return (
                s.addEventListener('load', u),
                s.addEventListener('error', d),
                s.addEventListener('timeout', f),
                s.addEventListener('abort', d),
                n.reportProgress &&
                  (s.addEventListener('progress', v),
                  a !== null && s.upload && s.upload.addEventListener('progress', w)),
                s.send(a),
                i.next({ type: rn.Sent }),
                () => {
                  (s.removeEventListener('error', d),
                    s.removeEventListener('abort', d),
                    s.removeEventListener('load', u),
                    s.removeEventListener('timeout', f),
                    n.reportProgress &&
                      (s.removeEventListener('progress', v),
                      a !== null && s.upload && s.upload.removeEventListener('progress', w)),
                    s.readyState !== s.DONE && s.abort());
                }
              );
            }),
        ),
      );
    }
    static ɵfac = function (r) {
      return new (r || t)(M(Ir));
    };
    static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
  }
  return t;
})();
function HI(t, e) {
  return e(t);
}
function $I(t, e, n) {
  return (r, o) => _e(n, () => e(r, (i) => t(i, o)));
}
var iy = new E('', { factory: () => [] }),
  sy = new E(''),
  ay = new E('', { factory: () => !0 });
var _c = (() => {
  class t {
    static ɵfac = function (r) {
      return new (r || t)();
    };
    static ɵprov = _({
      token: t,
      factory: function (r) {
        let o = null;
        return (r ? (o = new (r || t)()) : (o = M(Gf)), o);
      },
      providedIn: 'root',
    });
  }
  return t;
})();
var Dc = (() => {
    class t {
      backend;
      injector;
      chain = null;
      pendingTasks = g(fi);
      contributeToStability = g(ay);
      constructor(n, r) {
        ((this.backend = n), (this.injector = r));
      }
      handle(n) {
        if (this.chain === null) {
          let r = Array.from(new Set([...this.injector.get(iy), ...this.injector.get(sy, [])]));
          this.chain = r.reduceRight((o, i) => $I(o, i, this.injector), HI);
        }
        if (this.contributeToStability) {
          let r = this.pendingTasks.add();
          return this.chain(n, (o) => this.backend.handle(o)).pipe(zo(r));
        } else return this.chain(n, (r) => this.backend.handle(r));
      }
      static ɵfac = function (r) {
        return new (r || t)(M(_c), M(re));
      };
      static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
    }
    return t;
  })(),
  Wf = (() => {
    class t {
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({
        token: t,
        factory: function (r) {
          let o = null;
          return (r ? (o = new (r || t)()) : (o = M(Dc)), o);
        },
        providedIn: 'root',
      });
    }
    return t;
  })();
function Hf(t, e) {
  return {
    body: e,
    headers: t.headers,
    context: t.context,
    observe: t.observe,
    params: t.params,
    reportProgress: t.reportProgress,
    responseType: t.responseType,
    withCredentials: t.withCredentials,
    credentials: t.credentials,
    transferCache: t.transferCache,
    timeout: t.timeout,
    keepalive: t.keepalive,
    priority: t.priority,
    cache: t.cache,
    mode: t.mode,
    redirect: t.redirect,
    integrity: t.integrity,
    referrer: t.referrer,
    referrerPolicy: t.referrerPolicy,
  };
}
var Ec = (() => {
  class t {
    handler;
    constructor(n) {
      this.handler = n;
    }
    request(n, r, o = {}) {
      let i;
      if (n instanceof po) i = n;
      else {
        let c;
        o.headers instanceof Pt ? (c = o.headers) : (c = new Pt(o.headers));
        let l;
        (o.params &&
          (o.params instanceof nn ? (l = o.params) : (l = new nn({ fromObject: o.params }))),
          (i = new po(n, r, o.body !== void 0 ? o.body : null, {
            headers: c,
            context: o.context,
            params: l,
            reportProgress: o.reportProgress,
            responseType: o.responseType || 'json',
            withCredentials: o.withCredentials,
            transferCache: o.transferCache,
            keepalive: o.keepalive,
            priority: o.priority,
            cache: o.cache,
            mode: o.mode,
            redirect: o.redirect,
            credentials: o.credentials,
            referrer: o.referrer,
            referrerPolicy: o.referrerPolicy,
            integrity: o.integrity,
            timeout: o.timeout,
          })));
      }
      let s = V(i).pipe(zr((c) => this.handler.handle(c)));
      if (n instanceof po || o.observe === 'events') return s;
      let a = s.pipe(gt((c) => c instanceof mo));
      switch (o.observe || 'body') {
        case 'body':
          switch (i.responseType) {
            case 'arraybuffer':
              return a.pipe(
                q((c) => {
                  if (c.body !== null && !(c.body instanceof ArrayBuffer)) throw new D(2806, !1);
                  return c.body;
                }),
              );
            case 'blob':
              return a.pipe(
                q((c) => {
                  if (c.body !== null && !(c.body instanceof Blob)) throw new D(2807, !1);
                  return c.body;
                }),
              );
            case 'text':
              return a.pipe(
                q((c) => {
                  if (c.body !== null && typeof c.body != 'string') throw new D(2808, !1);
                  return c.body;
                }),
              );
            default:
              return a.pipe(q((c) => c.body));
          }
        case 'response':
          return a;
        default:
          throw new D(2809, !1);
      }
    }
    delete(n, r = {}) {
      return this.request('DELETE', n, r);
    }
    get(n, r = {}) {
      return this.request('GET', n, r);
    }
    head(n, r = {}) {
      return this.request('HEAD', n, r);
    }
    jsonp(n, r) {
      return this.request('JSONP', n, {
        params: new nn().append(r, 'JSONP_CALLBACK'),
        observe: 'body',
        responseType: 'json',
      });
    }
    options(n, r = {}) {
      return this.request('OPTIONS', n, r);
    }
    patch(n, r, o = {}) {
      return this.request('PATCH', n, Hf(o, r));
    }
    post(n, r, o = {}) {
      return this.request('POST', n, Hf(o, r));
    }
    put(n, r, o = {}) {
      return this.request('PUT', n, Hf(o, r));
    }
    static ɵfac = function (r) {
      return new (r || t)(M(Wf));
    };
    static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
  }
  return t;
})();
var zI = new E('', { factory: () => !0 }),
  GI = 'XSRF-TOKEN',
  WI = new E('', { factory: () => GI }),
  qI = 'X-XSRF-TOKEN',
  ZI = new E('', { factory: () => qI }),
  YI = (() => {
    class t {
      cookieName = g(WI);
      doc = g(fe);
      lastCookieString = '';
      lastToken = null;
      parseCount = 0;
      getToken() {
        let n = this.doc.cookie || '';
        return (
          n !== this.lastCookieString &&
            (this.parseCount++,
            (this.lastToken = Oi(n, this.cookieName)),
            (this.lastCookieString = n)),
          this.lastToken
        );
      }
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
    }
    return t;
  })(),
  cy = (() => {
    class t {
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({
        token: t,
        factory: function (r) {
          let o = null;
          return (r ? (o = new (r || t)()) : (o = M(YI)), o);
        },
        providedIn: 'root',
      });
    }
    return t;
  })();
function QI(t, e) {
  if (!g(zI) || t.method === 'GET' || t.method === 'HEAD') return e(t);
  try {
    let o = g(uo).href,
      { origin: i } = new URL(o),
      { origin: s } = new URL(t.url, i);
    if (i !== s) return e(t);
  } catch {
    return e(t);
  }
  let n = g(cy).getToken(),
    r = g(ZI);
  return (n != null && !t.headers.has(r) && (t = t.clone({ headers: t.headers.set(r, n) })), e(t));
}
var qf = (function (t) {
  return (
    (t[(t.Interceptors = 0)] = 'Interceptors'),
    (t[(t.LegacyInterceptors = 1)] = 'LegacyInterceptors'),
    (t[(t.CustomXsrfConfiguration = 2)] = 'CustomXsrfConfiguration'),
    (t[(t.NoXsrfProtection = 3)] = 'NoXsrfProtection'),
    (t[(t.JsonpSupport = 4)] = 'JsonpSupport'),
    (t[(t.RequestsMadeViaParent = 5)] = 'RequestsMadeViaParent'),
    (t[(t.Fetch = 6)] = 'Fetch'),
    t
  );
})(qf || {});
function KI(t, e) {
  return { ɵkind: t, ɵproviders: e };
}
function Zf(...t) {
  let e = [
    Ec,
    Dc,
    { provide: Wf, useExisting: Dc },
    { provide: _c, useFactory: () => g(oy, { optional: !0 }) ?? g(Gf) },
    { provide: iy, useValue: QI, multi: !0 },
  ];
  for (let n of t) e.push(...n.ɵproviders);
  return gn(e);
}
function Yf() {
  return KI(qf.Fetch, [gc, { provide: oy, useExisting: gc }, { provide: _c, useExisting: gc }]);
}
var ly = (() => {
  class t {
    _doc;
    constructor(n) {
      this._doc = n;
    }
    getTitle() {
      return this._doc.title;
    }
    setTitle(n) {
      this._doc.title = n || '';
    }
    static ɵfac = function (r) {
      return new (r || t)(M(fe));
    };
    static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
  }
  return t;
})();
var k = 'primary',
  es = Symbol('RouteTitle'),
  eh = class {
    params;
    constructor(e) {
      this.params = e || {};
    }
    has(e) {
      return Object.prototype.hasOwnProperty.call(this.params, e);
    }
    get(e) {
      if (this.has(e)) {
        let n = this.params[e];
        return Array.isArray(n) ? n[0] : n;
      }
      return null;
    }
    getAll(e) {
      if (this.has(e)) {
        let n = this.params[e];
        return Array.isArray(n) ? n : [n];
      }
      return [];
    }
    get keys() {
      return Object.keys(this.params);
    }
  };
function Tr(t) {
  return new eh(t);
}
function Qf(t, e, n) {
  for (let r = 0; r < t.length; r++) {
    let o = t[r],
      i = e[r];
    if (o[0] === ':') n[o.substring(1)] = i;
    else if (o !== i.path) return !1;
  }
  return !0;
}
function vy(t, e, n) {
  let r = n.path.split('/'),
    o = r.indexOf('**');
  if (o === -1) {
    if (r.length > t.length || (n.pathMatch === 'full' && (e.hasChildren() || r.length < t.length)))
      return null;
    let c = {},
      l = t.slice(0, r.length);
    return Qf(r, l, c) ? { consumed: l, posParams: c } : null;
  }
  if (o !== r.lastIndexOf('**')) return null;
  let i = r.slice(0, o),
    s = r.slice(o + 1);
  if (
    i.length + s.length > t.length ||
    (n.pathMatch === 'full' && e.hasChildren() && n.path !== '**')
  )
    return null;
  let a = {};
  return !Qf(i, t.slice(0, i.length), a) || !Qf(s, t.slice(t.length - s.length), a)
    ? null
    : { consumed: t, posParams: a };
}
function Tc(t) {
  return new Promise((e, n) => {
    t.pipe(zt()).subscribe({ next: (r) => e(r), error: (r) => n(r) });
  });
}
function eS(t, e) {
  if (t.length !== e.length) return !1;
  for (let n = 0; n < t.length; ++n) if (!Lt(t[n], e[n])) return !1;
  return !0;
}
function Lt(t, e) {
  let n = t ? th(t) : void 0,
    r = e ? th(e) : void 0;
  if (!n || !r || n.length != r.length) return !1;
  let o;
  for (let i = 0; i < n.length; i++) if (((o = n[i]), !yy(t[o], e[o]))) return !1;
  return !0;
}
function th(t) {
  return [...Object.keys(t), ...Object.getOwnPropertySymbols(t)];
}
function yy(t, e) {
  if (Array.isArray(t) && Array.isArray(e)) {
    if (t.length !== e.length) return !1;
    let n = [...t].sort(),
      r = [...e].sort();
    return n.every((o, i) => r[i] === o);
  } else return t === e;
}
function tS(t) {
  return t.length > 0 ? t[t.length - 1] : null;
}
function Nr(t) {
  return Vs(t) ? t : Sn(t) ? ie(Promise.resolve(t)) : V(t);
}
function Dy(t) {
  return Vs(t) ? Tc(t) : Promise.resolve(t);
}
var nS = { exact: Cy, subset: by },
  _y = { exact: rS, subset: oS, ignored: () => !0 },
  Ey = { paths: 'exact', fragment: 'ignored', matrixParams: 'ignored', queryParams: 'exact' },
  nh = { paths: 'subset', fragment: 'ignored', matrixParams: 'ignored', queryParams: 'subset' };
function uy(t, e, n) {
  return (
    nS[n.paths](t.root, e.root, n.matrixParams) &&
    _y[n.queryParams](t.queryParams, e.queryParams) &&
    !(n.fragment === 'exact' && t.fragment !== e.fragment)
  );
}
function rS(t, e) {
  return Lt(t, e);
}
function Cy(t, e, n) {
  if (
    !Sr(t.segments, e.segments) ||
    !wc(t.segments, e.segments, n) ||
    t.numberOfChildren !== e.numberOfChildren
  )
    return !1;
  for (let r in e.children) if (!t.children[r] || !Cy(t.children[r], e.children[r], n)) return !1;
  return !0;
}
function oS(t, e) {
  return (
    Object.keys(e).length <= Object.keys(t).length && Object.keys(e).every((n) => yy(t[n], e[n]))
  );
}
function by(t, e, n) {
  return wy(t, e, e.segments, n);
}
function wy(t, e, n, r) {
  if (t.segments.length > n.length) {
    let o = t.segments.slice(0, n.length);
    return !(!Sr(o, n) || e.hasChildren() || !wc(o, n, r));
  } else if (t.segments.length === n.length) {
    if (!Sr(t.segments, n) || !wc(t.segments, n, r)) return !1;
    for (let o in e.children) if (!t.children[o] || !by(t.children[o], e.children[o], r)) return !1;
    return !0;
  } else {
    let o = n.slice(0, t.segments.length),
      i = n.slice(t.segments.length);
    return !Sr(t.segments, o) || !wc(t.segments, o, r) || !t.children[k]
      ? !1
      : wy(t.children[k], e, i, r);
  }
}
function wc(t, e, n) {
  return e.every((r, o) => _y[n](t[o].parameters, r.parameters));
}
var et = class {
    root;
    queryParams;
    fragment;
    _queryParamMap;
    constructor(e = new $([], {}), n = {}, r = null) {
      ((this.root = e), (this.queryParams = n), (this.fragment = r));
    }
    get queryParamMap() {
      return ((this._queryParamMap ??= Tr(this.queryParams)), this._queryParamMap);
    }
    toString() {
      return aS.serialize(this);
    }
  },
  $ = class {
    segments;
    children;
    parent = null;
    constructor(e, n) {
      ((this.segments = e),
        (this.children = n),
        Object.values(n).forEach((r) => (r.parent = this)));
    }
    hasChildren() {
      return this.numberOfChildren > 0;
    }
    get numberOfChildren() {
      return Object.keys(this.children).length;
    }
    toString() {
      return Ic(this);
    }
  },
  xn = class {
    path;
    parameters;
    _parameterMap;
    constructor(e, n) {
      ((this.path = e), (this.parameters = n));
    }
    get parameterMap() {
      return ((this._parameterMap ??= Tr(this.parameters)), this._parameterMap);
    }
    toString() {
      return Sy(this);
    }
  };
function iS(t, e) {
  return Sr(t, e) && t.every((n, r) => Lt(n.parameters, e[r].parameters));
}
function Sr(t, e) {
  return t.length !== e.length ? !1 : t.every((n, r) => n.path === e[r].path);
}
function sS(t, e) {
  let n = [];
  return (
    Object.entries(t.children).forEach(([r, o]) => {
      r === k && (n = n.concat(e(o, r)));
    }),
    Object.entries(t.children).forEach(([r, o]) => {
      r !== k && (n = n.concat(e(o, r)));
    }),
    n
  );
}
var Io = (() => {
    class t {
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: () => new Rn(), providedIn: 'root' });
    }
    return t;
  })(),
  Rn = class {
    parse(e) {
      let n = new oh(e);
      return new et(n.parseRootSegment(), n.parseQueryParams(), n.parseFragment());
    }
    serialize(e) {
      let n = `/${Bi(e.root, !0)}`,
        r = uS(e.queryParams),
        o = typeof e.fragment == 'string' ? `#${cS(e.fragment)}` : '';
      return `${n}${r}${o}`;
    }
  },
  aS = new Rn();
function Ic(t) {
  return t.segments.map((e) => Sy(e)).join('/');
}
function Bi(t, e) {
  if (!t.hasChildren()) return Ic(t);
  if (e) {
    let n = t.children[k] ? Bi(t.children[k], !1) : '',
      r = [];
    return (
      Object.entries(t.children).forEach(([o, i]) => {
        o !== k && r.push(`${o}:${Bi(i, !1)}`);
      }),
      r.length > 0 ? `${n}(${r.join('//')})` : n
    );
  } else {
    let n = sS(t, (r, o) => (o === k ? [Bi(t.children[k], !1)] : [`${o}:${Bi(r, !1)}`]));
    return Object.keys(t.children).length === 1 && t.children[k] != null
      ? `${Ic(t)}/${n[0]}`
      : `${Ic(t)}/(${n.join('//')})`;
  }
}
function Iy(t) {
  return encodeURIComponent(t)
    .replace(/%40/g, '@')
    .replace(/%3A/gi, ':')
    .replace(/%24/g, '$')
    .replace(/%2C/gi, ',');
}
function Cc(t) {
  return Iy(t).replace(/%3B/gi, ';');
}
function cS(t) {
  return encodeURI(t);
}
function rh(t) {
  return Iy(t).replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/%26/gi, '&');
}
function Sc(t) {
  return decodeURIComponent(t);
}
function dy(t) {
  return Sc(t.replace(/\+/g, '%20'));
}
function Sy(t) {
  return `${rh(t.path)}${lS(t.parameters)}`;
}
function lS(t) {
  return Object.entries(t)
    .map(([e, n]) => `;${rh(e)}=${rh(n)}`)
    .join('');
}
function uS(t) {
  let e = Object.entries(t)
    .map(([n, r]) =>
      Array.isArray(r) ? r.map((o) => `${Cc(n)}=${Cc(o)}`).join('&') : `${Cc(n)}=${Cc(r)}`,
    )
    .filter((n) => n);
  return e.length ? `?${e.join('&')}` : '';
}
var dS = /^[^\/()?;#]+/;
function Kf(t) {
  let e = t.match(dS);
  return e ? e[0] : '';
}
var fS = /^[^\/()?;=#]+/;
function hS(t) {
  let e = t.match(fS);
  return e ? e[0] : '';
}
var pS = /^[^=?&#]+/;
function gS(t) {
  let e = t.match(pS);
  return e ? e[0] : '';
}
var mS = /^[^&#]+/;
function vS(t) {
  let e = t.match(mS);
  return e ? e[0] : '';
}
var oh = class {
  url;
  remaining;
  constructor(e) {
    ((this.url = e), (this.remaining = e));
  }
  parseRootSegment() {
    for (; this.consumeOptional('/'););
    return this.remaining === '' || this.peekStartsWith('?') || this.peekStartsWith('#')
      ? new $([], {})
      : new $([], this.parseChildren());
  }
  parseQueryParams() {
    let e = {};
    if (this.consumeOptional('?'))
      do this.parseQueryParam(e);
      while (this.consumeOptional('&'));
    return e;
  }
  parseFragment() {
    return this.consumeOptional('#') ? decodeURIComponent(this.remaining) : null;
  }
  parseChildren(e = 0) {
    if (e > 50) throw new D(4010, !1);
    if (this.remaining === '') return {};
    this.consumeOptional('/');
    let n = [];
    for (
      this.peekStartsWith('(') || n.push(this.parseSegment());
      this.peekStartsWith('/') && !this.peekStartsWith('//') && !this.peekStartsWith('/(');
    )
      (this.capture('/'), n.push(this.parseSegment()));
    let r = {};
    this.peekStartsWith('/(') && (this.capture('/'), (r = this.parseParens(!0, e)));
    let o = {};
    return (
      this.peekStartsWith('(') && (o = this.parseParens(!1, e)),
      (n.length > 0 || Object.keys(r).length > 0) && (o[k] = new $(n, r)),
      o
    );
  }
  parseSegment() {
    let e = Kf(this.remaining);
    if (e === '' && this.peekStartsWith(';')) throw new D(4009, !1);
    return (this.capture(e), new xn(Sc(e), this.parseMatrixParams()));
  }
  parseMatrixParams() {
    let e = {};
    for (; this.consumeOptional(';');) this.parseParam(e);
    return e;
  }
  parseParam(e) {
    let n = hS(this.remaining);
    if (!n) return;
    this.capture(n);
    let r = '';
    if (this.consumeOptional('=')) {
      let o = Kf(this.remaining);
      o && ((r = o), this.capture(r));
    }
    e[Sc(n)] = Sc(r);
  }
  parseQueryParam(e) {
    let n = gS(this.remaining);
    if (!n) return;
    this.capture(n);
    let r = '';
    if (this.consumeOptional('=')) {
      let s = vS(this.remaining);
      s && ((r = s), this.capture(r));
    }
    let o = dy(n),
      i = dy(r);
    if (e.hasOwnProperty(o)) {
      let s = e[o];
      (Array.isArray(s) || ((s = [s]), (e[o] = s)), s.push(i));
    } else e[o] = i;
  }
  parseParens(e, n) {
    let r = {};
    for (this.capture('('); !this.consumeOptional(')') && this.remaining.length > 0;) {
      let o = Kf(this.remaining),
        i = this.remaining[o.length];
      if (i !== '/' && i !== ')' && i !== ';') throw new D(4010, !1);
      let s;
      o.indexOf(':') > -1
        ? ((s = o.slice(0, o.indexOf(':'))), this.capture(s), this.capture(':'))
        : e && (s = k);
      let a = this.parseChildren(n + 1);
      ((r[s ?? k] = Object.keys(a).length === 1 && a[k] ? a[k] : new $([], a)),
        this.consumeOptional('//'));
    }
    return r;
  }
  peekStartsWith(e) {
    return this.remaining.startsWith(e);
  }
  consumeOptional(e) {
    return this.peekStartsWith(e)
      ? ((this.remaining = this.remaining.substring(e.length)), !0)
      : !1;
  }
  capture(e) {
    if (!this.consumeOptional(e)) throw new D(4011, !1);
  }
};
function Ty(t) {
  return t.segments.length > 0 ? new $([], { [k]: t }) : t;
}
function My(t) {
  let e = {};
  for (let [r, o] of Object.entries(t.children)) {
    let i = My(o);
    if (r === k && i.segments.length === 0 && i.hasChildren())
      for (let [s, a] of Object.entries(i.children)) e[s] = a;
    else (i.segments.length > 0 || i.hasChildren()) && (e[r] = i);
  }
  let n = new $(t.segments, e);
  return yS(n);
}
function yS(t) {
  if (t.numberOfChildren === 1 && t.children[k]) {
    let e = t.children[k];
    return new $(t.segments.concat(e.segments), e.children);
  }
  return t;
}
function kn(t) {
  return t instanceof et;
}
function Ay(t, e, n = null, r = null, o = new Rn()) {
  let i = Ny(t);
  return xy(i, e, n, r, o);
}
function Ny(t) {
  let e;
  function n(i) {
    let s = {};
    for (let c of i.children) {
      let l = n(c);
      s[c.outlet] = l;
    }
    let a = new $(i.url, s);
    return (i === t && (e = a), a);
  }
  let r = n(t.root),
    o = Ty(r);
  return e ?? o;
}
function xy(t, e, n, r, o) {
  let i = t;
  for (; i.parent;) i = i.parent;
  if (e.length === 0) return Jf(i, i, i, n, r, o);
  let s = DS(e);
  if (s.toRoot()) return Jf(i, i, new $([], {}), n, r, o);
  let a = _S(s, i, t),
    c = a.processChildren
      ? $i(a.segmentGroup, a.index, s.commands)
      : ky(a.segmentGroup, a.index, s.commands);
  return Jf(i, a.segmentGroup, c, n, r, o);
}
function Mc(t) {
  return typeof t == 'object' && t != null && !t.outlets && !t.segmentPath;
}
function Wi(t) {
  return typeof t == 'object' && t != null && t.outlets;
}
function fy(t, e, n) {
  t ||= '\u0275';
  let r = new et();
  return ((r.queryParams = { [t]: e }), n.parse(n.serialize(r)).queryParams[t]);
}
function Jf(t, e, n, r, o, i) {
  let s = {};
  for (let [l, u] of Object.entries(r ?? {}))
    s[l] = Array.isArray(u) ? u.map((d) => fy(l, d, i)) : fy(l, u, i);
  let a;
  t === e ? (a = n) : (a = Ry(t, e, n));
  let c = Ty(My(a));
  return new et(c, s, o);
}
function Ry(t, e, n) {
  let r = {};
  return (
    Object.entries(t.children).forEach(([o, i]) => {
      i === e ? (r[o] = n) : (r[o] = Ry(i, e, n));
    }),
    new $(t.segments, r)
  );
}
var Ac = class {
  isAbsolute;
  numberOfDoubleDots;
  commands;
  constructor(e, n, r) {
    if (
      ((this.isAbsolute = e),
      (this.numberOfDoubleDots = n),
      (this.commands = r),
      e && r.length > 0 && Mc(r[0]))
    )
      throw new D(4003, !1);
    let o = r.find(Wi);
    if (o && o !== tS(r)) throw new D(4004, !1);
  }
  toRoot() {
    return this.isAbsolute && this.commands.length === 1 && this.commands[0] == '/';
  }
};
function DS(t) {
  if (typeof t[0] == 'string' && t.length === 1 && t[0] === '/') return new Ac(!0, 0, t);
  let e = 0,
    n = !1,
    r = t.reduce((o, i, s) => {
      if (typeof i == 'object' && i != null) {
        if (i.outlets) {
          let a = {};
          return (
            Object.entries(i.outlets).forEach(([c, l]) => {
              a[c] = typeof l == 'string' ? l.split('/') : l;
            }),
            [...o, { outlets: a }]
          );
        }
        if (i.segmentPath) return [...o, i.segmentPath];
      }
      return typeof i != 'string'
        ? [...o, i]
        : s === 0
          ? (i.split('/').forEach((a, c) => {
              (c == 0 && a === '.') ||
                (c == 0 && a === '' ? (n = !0) : a === '..' ? e++ : a != '' && o.push(a));
            }),
            o)
          : [...o, i];
    }, []);
  return new Ac(n, e, r);
}
var yo = class {
  segmentGroup;
  processChildren;
  index;
  constructor(e, n, r) {
    ((this.segmentGroup = e), (this.processChildren = n), (this.index = r));
  }
};
function _S(t, e, n) {
  if (t.isAbsolute) return new yo(e, !0, 0);
  if (!n) return new yo(e, !1, NaN);
  if (n.parent === null) return new yo(n, !0, 0);
  let r = Mc(t.commands[0]) ? 0 : 1,
    o = n.segments.length - 1 + r;
  return ES(n, o, t.numberOfDoubleDots);
}
function ES(t, e, n) {
  let r = t,
    o = e,
    i = n;
  for (; i > o;) {
    if (((i -= o), (r = r.parent), !r)) throw new D(4005, !1);
    o = r.segments.length;
  }
  return new yo(r, !1, o - i);
}
function CS(t) {
  return Wi(t[0]) ? t[0].outlets : { [k]: t };
}
function ky(t, e, n) {
  if (((t ??= new $([], {})), t.segments.length === 0 && t.hasChildren())) return $i(t, e, n);
  let r = bS(t, e, n),
    o = n.slice(r.commandIndex);
  if (r.match && r.pathIndex < t.segments.length) {
    let i = new $(t.segments.slice(0, r.pathIndex), {});
    return ((i.children[k] = new $(t.segments.slice(r.pathIndex), t.children)), $i(i, 0, o));
  } else
    return r.match && o.length === 0
      ? new $(t.segments, {})
      : r.match && !t.hasChildren()
        ? ih(t, e, n)
        : r.match
          ? $i(t, 0, o)
          : ih(t, e, n);
}
function $i(t, e, n) {
  if (n.length === 0) return new $(t.segments, {});
  {
    let r = CS(n),
      o = {};
    if (
      Object.keys(r).some((i) => i !== k) &&
      t.children[k] &&
      t.numberOfChildren === 1 &&
      t.children[k].segments.length === 0
    ) {
      let i = $i(t.children[k], e, n);
      return new $(t.segments, i.children);
    }
    return (
      Object.entries(r).forEach(([i, s]) => {
        (typeof s == 'string' && (s = [s]), s !== null && (o[i] = ky(t.children[i], e, s)));
      }),
      Object.entries(t.children).forEach(([i, s]) => {
        r[i] === void 0 && (o[i] = s);
      }),
      new $(t.segments, o)
    );
  }
}
function bS(t, e, n) {
  let r = 0,
    o = e,
    i = { match: !1, pathIndex: 0, commandIndex: 0 };
  for (; o < t.segments.length;) {
    if (r >= n.length) return i;
    let s = t.segments[o],
      a = n[r];
    if (Wi(a)) break;
    let c = `${a}`,
      l = r < n.length - 1 ? n[r + 1] : null;
    if (o > 0 && c === void 0) break;
    if (c && l && typeof l == 'object' && l.outlets === void 0) {
      if (!py(c, l, s)) return i;
      r += 2;
    } else {
      if (!py(c, {}, s)) return i;
      r++;
    }
    o++;
  }
  return { match: !0, pathIndex: o, commandIndex: r };
}
function ih(t, e, n) {
  let r = t.segments.slice(0, e),
    o = 0;
  for (; o < n.length;) {
    let i = n[o];
    if (Wi(i)) {
      let c = wS(i.outlets);
      return new $(r, c);
    }
    if (o === 0 && Mc(n[0])) {
      let c = t.segments[e];
      (r.push(new xn(c.path, hy(n[0]))), o++);
      continue;
    }
    let s = Wi(i) ? i.outlets[k] : `${i}`,
      a = o < n.length - 1 ? n[o + 1] : null;
    s && a && Mc(a) ? (r.push(new xn(s, hy(a))), (o += 2)) : (r.push(new xn(s, {})), o++);
  }
  return new $(r, {});
}
function wS(t) {
  let e = {};
  return (
    Object.entries(t).forEach(([n, r]) => {
      (typeof r == 'string' && (r = [r]), r !== null && (e[n] = ih(new $([], {}), 0, r)));
    }),
    e
  );
}
function hy(t) {
  let e = {};
  return (Object.entries(t).forEach(([n, r]) => (e[n] = `${r}`)), e);
}
function py(t, e, n) {
  return t == n.path && Lt(e, n.parameters);
}
var zi = 'imperative',
  Ce = (function (t) {
    return (
      (t[(t.NavigationStart = 0)] = 'NavigationStart'),
      (t[(t.NavigationEnd = 1)] = 'NavigationEnd'),
      (t[(t.NavigationCancel = 2)] = 'NavigationCancel'),
      (t[(t.NavigationError = 3)] = 'NavigationError'),
      (t[(t.RoutesRecognized = 4)] = 'RoutesRecognized'),
      (t[(t.ResolveStart = 5)] = 'ResolveStart'),
      (t[(t.ResolveEnd = 6)] = 'ResolveEnd'),
      (t[(t.GuardsCheckStart = 7)] = 'GuardsCheckStart'),
      (t[(t.GuardsCheckEnd = 8)] = 'GuardsCheckEnd'),
      (t[(t.RouteConfigLoadStart = 9)] = 'RouteConfigLoadStart'),
      (t[(t.RouteConfigLoadEnd = 10)] = 'RouteConfigLoadEnd'),
      (t[(t.ChildActivationStart = 11)] = 'ChildActivationStart'),
      (t[(t.ChildActivationEnd = 12)] = 'ChildActivationEnd'),
      (t[(t.ActivationStart = 13)] = 'ActivationStart'),
      (t[(t.ActivationEnd = 14)] = 'ActivationEnd'),
      (t[(t.Scroll = 15)] = 'Scroll'),
      (t[(t.NavigationSkipped = 16)] = 'NavigationSkipped'),
      t
    );
  })(Ce || {}),
  tt = class {
    id;
    url;
    constructor(e, n) {
      ((this.id = e), (this.url = n));
    }
  },
  Mr = class extends tt {
    type = Ce.NavigationStart;
    navigationTrigger;
    restoredState;
    constructor(e, n, r = 'imperative', o = null) {
      (super(e, n), (this.navigationTrigger = r), (this.restoredState = o));
    }
    toString() {
      return `NavigationStart(id: ${this.id}, url: '${this.url}')`;
    }
  },
  jt = class extends tt {
    urlAfterRedirects;
    type = Ce.NavigationEnd;
    constructor(e, n, r) {
      (super(e, n), (this.urlAfterRedirects = r));
    }
    toString() {
      return `NavigationEnd(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}')`;
    }
  },
  ke = (function (t) {
    return (
      (t[(t.Redirect = 0)] = 'Redirect'),
      (t[(t.SupersededByNewNavigation = 1)] = 'SupersededByNewNavigation'),
      (t[(t.NoDataFromResolver = 2)] = 'NoDataFromResolver'),
      (t[(t.GuardRejected = 3)] = 'GuardRejected'),
      (t[(t.Aborted = 4)] = 'Aborted'),
      t
    );
  })(ke || {}),
  qi = (function (t) {
    return (
      (t[(t.IgnoredSameUrlNavigation = 0)] = 'IgnoredSameUrlNavigation'),
      (t[(t.IgnoredByUrlHandlingStrategy = 1)] = 'IgnoredByUrlHandlingStrategy'),
      t
    );
  })(qi || {}),
  ft = class extends tt {
    reason;
    code;
    type = Ce.NavigationCancel;
    constructor(e, n, r, o) {
      (super(e, n), (this.reason = r), (this.code = o));
    }
    toString() {
      return `NavigationCancel(id: ${this.id}, url: '${this.url}')`;
    }
  };
function Oy(t) {
  return t instanceof ft && (t.code === ke.Redirect || t.code === ke.SupersededByNewNavigation);
}
var sn = class extends tt {
    reason;
    code;
    type = Ce.NavigationSkipped;
    constructor(e, n, r, o) {
      (super(e, n), (this.reason = r), (this.code = o));
    }
  },
  Ar = class extends tt {
    error;
    target;
    type = Ce.NavigationError;
    constructor(e, n, r, o) {
      (super(e, n), (this.error = r), (this.target = o));
    }
    toString() {
      return `NavigationError(id: ${this.id}, url: '${this.url}', error: ${this.error})`;
    }
  },
  Zi = class extends tt {
    urlAfterRedirects;
    state;
    type = Ce.RoutesRecognized;
    constructor(e, n, r, o) {
      (super(e, n), (this.urlAfterRedirects = r), (this.state = o));
    }
    toString() {
      return `RoutesRecognized(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state})`;
    }
  },
  Nc = class extends tt {
    urlAfterRedirects;
    state;
    type = Ce.GuardsCheckStart;
    constructor(e, n, r, o) {
      (super(e, n), (this.urlAfterRedirects = r), (this.state = o));
    }
    toString() {
      return `GuardsCheckStart(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state})`;
    }
  },
  xc = class extends tt {
    urlAfterRedirects;
    state;
    shouldActivate;
    type = Ce.GuardsCheckEnd;
    constructor(e, n, r, o, i) {
      (super(e, n), (this.urlAfterRedirects = r), (this.state = o), (this.shouldActivate = i));
    }
    toString() {
      return `GuardsCheckEnd(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state}, shouldActivate: ${this.shouldActivate})`;
    }
  },
  Rc = class extends tt {
    urlAfterRedirects;
    state;
    type = Ce.ResolveStart;
    constructor(e, n, r, o) {
      (super(e, n), (this.urlAfterRedirects = r), (this.state = o));
    }
    toString() {
      return `ResolveStart(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state})`;
    }
  },
  kc = class extends tt {
    urlAfterRedirects;
    state;
    type = Ce.ResolveEnd;
    constructor(e, n, r, o) {
      (super(e, n), (this.urlAfterRedirects = r), (this.state = o));
    }
    toString() {
      return `ResolveEnd(id: ${this.id}, url: '${this.url}', urlAfterRedirects: '${this.urlAfterRedirects}', state: ${this.state})`;
    }
  },
  Oc = class {
    route;
    type = Ce.RouteConfigLoadStart;
    constructor(e) {
      this.route = e;
    }
    toString() {
      return `RouteConfigLoadStart(path: ${this.route.path})`;
    }
  },
  Fc = class {
    route;
    type = Ce.RouteConfigLoadEnd;
    constructor(e) {
      this.route = e;
    }
    toString() {
      return `RouteConfigLoadEnd(path: ${this.route.path})`;
    }
  },
  Pc = class {
    snapshot;
    type = Ce.ChildActivationStart;
    constructor(e) {
      this.snapshot = e;
    }
    toString() {
      return `ChildActivationStart(path: '${(this.snapshot.routeConfig && this.snapshot.routeConfig.path) || ''}')`;
    }
  },
  Lc = class {
    snapshot;
    type = Ce.ChildActivationEnd;
    constructor(e) {
      this.snapshot = e;
    }
    toString() {
      return `ChildActivationEnd(path: '${(this.snapshot.routeConfig && this.snapshot.routeConfig.path) || ''}')`;
    }
  },
  jc = class {
    snapshot;
    type = Ce.ActivationStart;
    constructor(e) {
      this.snapshot = e;
    }
    toString() {
      return `ActivationStart(path: '${(this.snapshot.routeConfig && this.snapshot.routeConfig.path) || ''}')`;
    }
  },
  Vc = class {
    snapshot;
    type = Ce.ActivationEnd;
    constructor(e) {
      this.snapshot = e;
    }
    toString() {
      return `ActivationEnd(path: '${(this.snapshot.routeConfig && this.snapshot.routeConfig.path) || ''}')`;
    }
  };
var _o = class {},
  Yi = class {},
  Eo = class {
    url;
    navigationBehaviorOptions;
    constructor(e, n) {
      ((this.url = e), (this.navigationBehaviorOptions = n));
    }
  };
function IS(t) {
  return !(t instanceof _o) && !(t instanceof Eo) && !(t instanceof Yi);
}
var Uc = class {
    rootInjector;
    outlet = null;
    route = null;
    children;
    attachRef = null;
    get injector() {
      return this.route?.snapshot._environmentInjector ?? this.rootInjector;
    }
    constructor(e) {
      ((this.rootInjector = e), (this.children = new So(this.rootInjector)));
    }
  },
  So = (() => {
    class t {
      rootInjector;
      contexts = new Map();
      constructor(n) {
        this.rootInjector = n;
      }
      onChildOutletCreated(n, r) {
        let o = this.getOrCreateContext(n);
        ((o.outlet = r), this.contexts.set(n, o));
      }
      onChildOutletDestroyed(n) {
        let r = this.getContext(n);
        r && ((r.outlet = null), (r.attachRef = null));
      }
      onOutletDeactivated() {
        let n = this.contexts;
        return ((this.contexts = new Map()), n);
      }
      onOutletReAttached(n) {
        this.contexts = n;
      }
      getOrCreateContext(n) {
        let r = this.getContext(n);
        return (r || ((r = new Uc(this.rootInjector)), this.contexts.set(n, r)), r);
      }
      getContext(n) {
        return this.contexts.get(n) || null;
      }
      static ɵfac = function (r) {
        return new (r || t)(M(re));
      };
      static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
    }
    return t;
  })(),
  Bc = class {
    _root;
    constructor(e) {
      this._root = e;
    }
    get root() {
      return this._root.value;
    }
    parent(e) {
      let n = this.pathFromRoot(e);
      return n.length > 1 ? n[n.length - 2] : null;
    }
    children(e) {
      let n = sh(e, this._root);
      return n ? n.children.map((r) => r.value) : [];
    }
    firstChild(e) {
      let n = sh(e, this._root);
      return n && n.children.length > 0 ? n.children[0].value : null;
    }
    siblings(e) {
      let n = ah(e, this._root);
      return n.length < 2
        ? []
        : n[n.length - 2].children.map((o) => o.value).filter((o) => o !== e);
    }
    pathFromRoot(e) {
      return ah(e, this._root).map((n) => n.value);
    }
  };
function sh(t, e) {
  if (t === e.value) return e;
  for (let n of e.children) {
    let r = sh(t, n);
    if (r) return r;
  }
  return null;
}
function ah(t, e) {
  if (t === e.value) return [e];
  for (let n of e.children) {
    let r = ah(t, n);
    if (r.length) return (r.unshift(e), r);
  }
  return [];
}
var Xe = class {
  value;
  children;
  constructor(e, n) {
    ((this.value = e), (this.children = n));
  }
  toString() {
    return `TreeNode(${this.value})`;
  }
};
function vo(t) {
  let e = {};
  return (t && t.children.forEach((n) => (e[n.value.outlet] = n)), e);
}
var Qi = class extends Bc {
  snapshot;
  constructor(e, n) {
    (super(e), (this.snapshot = n), mh(this, e));
  }
  toString() {
    return this.snapshot.toString();
  }
};
function Fy(t, e) {
  let n = SS(t, e),
    r = new Se([new xn('', {})]),
    o = new Se({}),
    i = new Se({}),
    s = new Se({}),
    a = new Se(''),
    c = new It(r, o, s, a, i, k, t, n.root);
  return ((c.snapshot = n.root), new Qi(new Xe(c, []), n));
}
function SS(t, e) {
  let n = {},
    r = {},
    o = {},
    s = new Co([], n, o, '', r, k, t, null, {}, e);
  return new Ki('', new Xe(s, []));
}
var It = class {
  urlSubject;
  paramsSubject;
  queryParamsSubject;
  fragmentSubject;
  dataSubject;
  outlet;
  component;
  snapshot;
  _futureSnapshot;
  _routerState;
  _paramMap;
  _queryParamMap;
  title;
  url;
  params;
  queryParams;
  fragment;
  data;
  constructor(e, n, r, o, i, s, a, c) {
    ((this.urlSubject = e),
      (this.paramsSubject = n),
      (this.queryParamsSubject = r),
      (this.fragmentSubject = o),
      (this.dataSubject = i),
      (this.outlet = s),
      (this.component = a),
      (this._futureSnapshot = c),
      (this.title = this.dataSubject?.pipe(q((l) => l[es])) ?? V(void 0)),
      (this.url = e),
      (this.params = n),
      (this.queryParams = r),
      (this.fragment = o),
      (this.data = i));
  }
  get routeConfig() {
    return this._futureSnapshot.routeConfig;
  }
  get root() {
    return this._routerState.root;
  }
  get parent() {
    return this._routerState.parent(this);
  }
  get firstChild() {
    return this._routerState.firstChild(this);
  }
  get children() {
    return this._routerState.children(this);
  }
  get pathFromRoot() {
    return this._routerState.pathFromRoot(this);
  }
  get paramMap() {
    return ((this._paramMap ??= this.params.pipe(q((e) => Tr(e)))), this._paramMap);
  }
  get queryParamMap() {
    return ((this._queryParamMap ??= this.queryParams.pipe(q((e) => Tr(e)))), this._queryParamMap);
  }
  toString() {
    return this.snapshot ? this.snapshot.toString() : `Future(${this._futureSnapshot})`;
  }
};
function gh(t, e, n = 'emptyOnly') {
  let r,
    { routeConfig: o } = t;
  return (
    e !== null &&
    (n === 'always' || o?.path === '' || (!e.component && !e.routeConfig?.loadComponent))
      ? (r = {
          params: m(m({}, e.params), t.params),
          data: m(m({}, e.data), t.data),
          resolve: m(m(m(m({}, t.data), e.data), o?.data), t._resolvedData),
        })
      : (r = {
          params: m({}, t.params),
          data: m({}, t.data),
          resolve: m(m({}, t.data), t._resolvedData ?? {}),
        }),
    o && Ly(o) && (r.resolve[es] = o.title),
    r
  );
}
var Co = class {
    url;
    params;
    queryParams;
    fragment;
    data;
    outlet;
    component;
    routeConfig;
    _resolve;
    _resolvedData;
    _routerState;
    _paramMap;
    _queryParamMap;
    _environmentInjector;
    get title() {
      return this.data?.[es];
    }
    constructor(e, n, r, o, i, s, a, c, l, u) {
      ((this.url = e),
        (this.params = n),
        (this.queryParams = r),
        (this.fragment = o),
        (this.data = i),
        (this.outlet = s),
        (this.component = a),
        (this.routeConfig = c),
        (this._resolve = l),
        (this._environmentInjector = u));
    }
    get root() {
      return this._routerState.root;
    }
    get parent() {
      return this._routerState.parent(this);
    }
    get firstChild() {
      return this._routerState.firstChild(this);
    }
    get children() {
      return this._routerState.children(this);
    }
    get pathFromRoot() {
      return this._routerState.pathFromRoot(this);
    }
    get paramMap() {
      return ((this._paramMap ??= Tr(this.params)), this._paramMap);
    }
    get queryParamMap() {
      return ((this._queryParamMap ??= Tr(this.queryParams)), this._queryParamMap);
    }
    toString() {
      let e = this.url.map((r) => r.toString()).join('/'),
        n = this.routeConfig ? this.routeConfig.path : '';
      return `Route(url:'${e}', path:'${n}')`;
    }
  },
  Ki = class extends Bc {
    url;
    constructor(e, n) {
      (super(n), (this.url = e), mh(this, n));
    }
    toString() {
      return Py(this._root);
    }
  };
function mh(t, e) {
  ((e.value._routerState = t), e.children.forEach((n) => mh(t, n)));
}
function Py(t) {
  let e = t.children.length > 0 ? ` { ${t.children.map(Py).join(', ')} } ` : '';
  return `${t.value}${e}`;
}
function Xf(t) {
  if (t.snapshot) {
    let e = t.snapshot,
      n = t._futureSnapshot;
    ((t.snapshot = n),
      Lt(e.queryParams, n.queryParams) || t.queryParamsSubject.next(n.queryParams),
      e.fragment !== n.fragment && t.fragmentSubject.next(n.fragment),
      Lt(e.params, n.params) || t.paramsSubject.next(n.params),
      eS(e.url, n.url) || t.urlSubject.next(n.url),
      Lt(e.data, n.data) || t.dataSubject.next(n.data));
  } else ((t.snapshot = t._futureSnapshot), t.dataSubject.next(t._futureSnapshot.data));
}
function ch(t, e) {
  let n = Lt(t.params, e.params) && iS(t.url, e.url),
    r = !t.parent != !e.parent;
  return n && !r && (!t.parent || ch(t.parent, e.parent));
}
function Ly(t) {
  return typeof t.title == 'string' || t.title === null;
}
var jy = new E(''),
  ts = (() => {
    class t {
      activated = null;
      get activatedComponentRef() {
        return this.activated;
      }
      _activatedRoute = null;
      name = k;
      activateEvents = new ue();
      deactivateEvents = new ue();
      attachEvents = new ue();
      detachEvents = new ue();
      routerOutletData = kv();
      parentContexts = g(So);
      location = g(Xt);
      changeDetector = g(Mn);
      inputBinder = g(Gc, { optional: !0 });
      supportsBindingToComponentInputs = !0;
      ngOnChanges(n) {
        if (n.name) {
          let { firstChange: r, previousValue: o } = n.name;
          if (r) return;
          (this.isTrackedInParentContexts(o) &&
            (this.deactivate(), this.parentContexts.onChildOutletDestroyed(o)),
            this.initializeOutletWithName());
        }
      }
      ngOnDestroy() {
        (this.isTrackedInParentContexts(this.name) &&
          this.parentContexts.onChildOutletDestroyed(this.name),
          this.inputBinder?.unsubscribeFromRouteData(this));
      }
      isTrackedInParentContexts(n) {
        return this.parentContexts.getContext(n)?.outlet === this;
      }
      ngOnInit() {
        this.initializeOutletWithName();
      }
      initializeOutletWithName() {
        if ((this.parentContexts.onChildOutletCreated(this.name, this), this.activated)) return;
        let n = this.parentContexts.getContext(this.name);
        n?.route &&
          (n.attachRef
            ? this.attach(n.attachRef, n.route)
            : this.activateWith(n.route, n.injector));
      }
      get isActivated() {
        return !!this.activated;
      }
      get component() {
        if (!this.activated) throw new D(4012, !1);
        return this.activated.instance;
      }
      get activatedRoute() {
        if (!this.activated) throw new D(4012, !1);
        return this._activatedRoute;
      }
      get activatedRouteData() {
        return this._activatedRoute ? this._activatedRoute.snapshot.data : {};
      }
      detach() {
        if (!this.activated) throw new D(4012, !1);
        this.location.detach();
        let n = this.activated;
        return (
          (this.activated = null),
          (this._activatedRoute = null),
          this.detachEvents.emit(n.instance),
          n
        );
      }
      attach(n, r) {
        ((this.activated = n),
          (this._activatedRoute = r),
          this.location.insert(n.hostView),
          this.inputBinder?.bindActivatedRouteToOutletComponent(this),
          this.attachEvents.emit(n.instance));
      }
      deactivate() {
        if (this.activated) {
          let n = this.component;
          (this.activated.destroy(),
            (this.activated = null),
            (this._activatedRoute = null),
            this.deactivateEvents.emit(n));
        }
      }
      activateWith(n, r) {
        if (this.isActivated) throw new D(4013, !1);
        this._activatedRoute = n;
        let o = this.location,
          s = n.snapshot.component,
          a = this.parentContexts.getOrCreateContext(this.name).children,
          c = new lh(n, a, o.injector, this.routerOutletData);
        ((this.activated = o.createComponent(s, {
          index: o.length,
          injector: c,
          environmentInjector: r,
        })),
          this.changeDetector.markForCheck(),
          this.inputBinder?.bindActivatedRouteToOutletComponent(this),
          this.activateEvents.emit(this.activated.instance));
      }
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵdir = Re({
        type: t,
        selectors: [['router-outlet']],
        inputs: { name: 'name', routerOutletData: [1, 'routerOutletData'] },
        outputs: {
          activateEvents: 'activate',
          deactivateEvents: 'deactivate',
          attachEvents: 'attach',
          detachEvents: 'detach',
        },
        exportAs: ['outlet'],
        features: [wn],
      });
    }
    return t;
  })(),
  lh = class {
    route;
    childContexts;
    parent;
    outletData;
    constructor(e, n, r, o) {
      ((this.route = e), (this.childContexts = n), (this.parent = r), (this.outletData = o));
    }
    get(e, n) {
      return e === It
        ? this.route
        : e === So
          ? this.childContexts
          : e === jy
            ? this.outletData
            : this.parent.get(e, n);
    }
  },
  Gc = new E('');
var vh = (() => {
  class t {
    static ɵfac = function (r) {
      return new (r || t)();
    };
    static ɵcmp = Ae({
      type: t,
      selectors: [['ng-component']],
      exportAs: ['emptyRouterOutlet'],
      decls: 1,
      vars: 0,
      template: function (r, o) {
        r & 1 && ce(0, 'router-outlet');
      },
      dependencies: [ts],
      encapsulation: 2,
    });
  }
  return t;
})();
function yh(t) {
  let e = t.children && t.children.map(yh),
    n = e ? O(m({}, t), { children: e }) : m({}, t);
  return (
    !n.component &&
      !n.loadComponent &&
      (e || n.loadChildren) &&
      n.outlet &&
      n.outlet !== k &&
      (n.component = vh),
    n
  );
}
function TS(t, e, n) {
  let r = Ji(t, e._root, n ? n._root : void 0);
  return new Qi(r, e);
}
function Ji(t, e, n) {
  if (n && t.shouldReuseRoute(e.value, n.value.snapshot)) {
    let r = n.value;
    r._futureSnapshot = e.value;
    let o = MS(t, e, n);
    return new Xe(r, o);
  } else {
    if (t.shouldAttach(e.value)) {
      let i = t.retrieve(e.value);
      if (i !== null) {
        let s = i.route;
        return (
          (s.value._futureSnapshot = e.value),
          (s.children = e.children.map((a) => Ji(t, a))),
          s
        );
      }
    }
    let r = AS(e.value),
      o = e.children.map((i) => Ji(t, i));
    return new Xe(r, o);
  }
}
function MS(t, e, n) {
  return e.children.map((r) => {
    for (let o of n.children) if (t.shouldReuseRoute(r.value, o.value.snapshot)) return Ji(t, r, o);
    return Ji(t, r);
  });
}
function AS(t) {
  return new It(
    new Se(t.url),
    new Se(t.params),
    new Se(t.queryParams),
    new Se(t.fragment),
    new Se(t.data),
    t.outlet,
    t.component,
    t,
  );
}
var bo = class {
    redirectTo;
    navigationBehaviorOptions;
    constructor(e, n) {
      ((this.redirectTo = e), (this.navigationBehaviorOptions = n));
    }
  },
  Vy = 'ngNavigationCancelingError';
function Hc(t, e) {
  let { redirectTo: n, navigationBehaviorOptions: r } = kn(e)
      ? { redirectTo: e, navigationBehaviorOptions: void 0 }
      : e,
    o = Uy(!1, ke.Redirect);
  return ((o.url = n), (o.navigationBehaviorOptions = r), o);
}
function Uy(t, e) {
  let n = new Error(`NavigationCancelingError: ${t || ''}`);
  return ((n[Vy] = !0), (n.cancellationCode = e), n);
}
function NS(t) {
  return By(t) && kn(t.url);
}
function By(t) {
  return !!t && t[Vy];
}
var uh = class {
    routeReuseStrategy;
    futureState;
    currState;
    forwardEvent;
    inputBindingEnabled;
    constructor(e, n, r, o, i) {
      ((this.routeReuseStrategy = e),
        (this.futureState = n),
        (this.currState = r),
        (this.forwardEvent = o),
        (this.inputBindingEnabled = i));
    }
    activate(e) {
      let n = this.futureState._root,
        r = this.currState ? this.currState._root : null;
      (this.deactivateChildRoutes(n, r, e),
        Xf(this.futureState.root),
        this.activateChildRoutes(n, r, e));
    }
    deactivateChildRoutes(e, n, r) {
      let o = vo(n);
      (e.children.forEach((i) => {
        let s = i.value.outlet;
        (this.deactivateRoutes(i, o[s], r), delete o[s]);
      }),
        Object.values(o).forEach((i) => {
          this.deactivateRouteAndItsChildren(i, r);
        }));
    }
    deactivateRoutes(e, n, r) {
      let o = e.value,
        i = n ? n.value : null;
      if (o === i)
        if (o.component) {
          let s = r.getContext(o.outlet);
          s && this.deactivateChildRoutes(e, n, s.children);
        } else this.deactivateChildRoutes(e, n, r);
      else i && this.deactivateRouteAndItsChildren(n, r);
    }
    deactivateRouteAndItsChildren(e, n) {
      e.value.component && this.routeReuseStrategy.shouldDetach(e.value.snapshot)
        ? this.detachAndStoreRouteSubtree(e, n)
        : this.deactivateRouteAndOutlet(e, n);
    }
    detachAndStoreRouteSubtree(e, n) {
      let r = n.getContext(e.value.outlet),
        o = r && e.value.component ? r.children : n,
        i = vo(e);
      for (let s of Object.values(i)) this.deactivateRouteAndItsChildren(s, o);
      if (r && r.outlet) {
        let s = r.outlet.detach(),
          a = r.children.onOutletDeactivated();
        this.routeReuseStrategy.store(e.value.snapshot, { componentRef: s, route: e, contexts: a });
      }
    }
    deactivateRouteAndOutlet(e, n) {
      let r = n.getContext(e.value.outlet),
        o = r && e.value.component ? r.children : n,
        i = vo(e);
      for (let s of Object.values(i)) this.deactivateRouteAndItsChildren(s, o);
      r &&
        (r.outlet && (r.outlet.deactivate(), r.children.onOutletDeactivated()),
        (r.attachRef = null),
        (r.route = null));
    }
    activateChildRoutes(e, n, r) {
      let o = vo(n);
      (e.children.forEach((i) => {
        (this.activateRoutes(i, o[i.value.outlet], r), this.forwardEvent(new Vc(i.value.snapshot)));
      }),
        e.children.length && this.forwardEvent(new Lc(e.value.snapshot)));
    }
    activateRoutes(e, n, r) {
      let o = e.value,
        i = n ? n.value : null;
      if ((Xf(o), o === i))
        if (o.component) {
          let s = r.getOrCreateContext(o.outlet);
          this.activateChildRoutes(e, n, s.children);
        } else this.activateChildRoutes(e, n, r);
      else if (o.component) {
        let s = r.getOrCreateContext(o.outlet);
        if (this.routeReuseStrategy.shouldAttach(o.snapshot)) {
          let a = this.routeReuseStrategy.retrieve(o.snapshot);
          (this.routeReuseStrategy.store(o.snapshot, null),
            s.children.onOutletReAttached(a.contexts),
            (s.attachRef = a.componentRef),
            (s.route = a.route.value),
            s.outlet && s.outlet.attach(a.componentRef, a.route.value),
            Xf(a.route.value),
            this.activateChildRoutes(e, null, s.children));
        } else
          ((s.attachRef = null),
            (s.route = o),
            s.outlet && s.outlet.activateWith(o, s.injector),
            this.activateChildRoutes(e, null, s.children));
      } else this.activateChildRoutes(e, null, r);
    }
  },
  $c = class {
    path;
    route;
    constructor(e) {
      ((this.path = e), (this.route = this.path[this.path.length - 1]));
    }
  },
  Do = class {
    component;
    route;
    constructor(e, n) {
      ((this.component = e), (this.route = n));
    }
  };
function xS(t, e, n) {
  let r = t._root,
    o = e ? e._root : null;
  return Hi(r, o, n, [r.value]);
}
function RS(t) {
  let e = t.routeConfig ? t.routeConfig.canActivateChild : null;
  return !e || e.length === 0 ? null : { node: t, guards: e };
}
function To(t, e) {
  let n = Symbol(),
    r = e.get(t, n);
  return r === n ? (typeof t == 'function' && !fu(t) ? t : e.get(t)) : r;
}
function Hi(t, e, n, r, o = { canDeactivateChecks: [], canActivateChecks: [] }) {
  let i = vo(e);
  return (
    t.children.forEach((s) => {
      (kS(s, i[s.value.outlet], n, r.concat([s.value]), o), delete i[s.value.outlet]);
    }),
    Object.entries(i).forEach(([s, a]) => Gi(a, n.getContext(s), o)),
    o
  );
}
function kS(t, e, n, r, o = { canDeactivateChecks: [], canActivateChecks: [] }) {
  let i = t.value,
    s = e ? e.value : null,
    a = n ? n.getContext(t.value.outlet) : null;
  if (s && i.routeConfig === s.routeConfig) {
    let c = OS(s, i, i.routeConfig.runGuardsAndResolvers);
    (c
      ? o.canActivateChecks.push(new $c(r))
      : ((i.data = s.data), (i._resolvedData = s._resolvedData)),
      i.component ? Hi(t, e, a ? a.children : null, r, o) : Hi(t, e, n, r, o),
      c &&
        a &&
        a.outlet &&
        a.outlet.isActivated &&
        o.canDeactivateChecks.push(new Do(a.outlet.component, s)));
  } else
    (s && Gi(e, a, o),
      o.canActivateChecks.push(new $c(r)),
      i.component ? Hi(t, null, a ? a.children : null, r, o) : Hi(t, null, n, r, o));
  return o;
}
function OS(t, e, n) {
  if (typeof n == 'function') return _e(e._environmentInjector, () => n(t, e));
  switch (n) {
    case 'pathParamsChange':
      return !Sr(t.url, e.url);
    case 'pathParamsOrQueryParamsChange':
      return !Sr(t.url, e.url) || !Lt(t.queryParams, e.queryParams);
    case 'always':
      return !0;
    case 'paramsOrQueryParamsChange':
      return !ch(t, e) || !Lt(t.queryParams, e.queryParams);
    default:
      return !ch(t, e);
  }
}
function Gi(t, e, n) {
  let r = vo(t),
    o = t.value;
  (Object.entries(r).forEach(([i, s]) => {
    o.component ? (e ? Gi(s, e.children.getContext(i), n) : Gi(s, null, n)) : Gi(s, e, n);
  }),
    o.component
      ? e && e.outlet && e.outlet.isActivated
        ? n.canDeactivateChecks.push(new Do(e.outlet.component, o))
        : n.canDeactivateChecks.push(new Do(null, o))
      : n.canDeactivateChecks.push(new Do(null, o)));
}
function ns(t) {
  return typeof t == 'function';
}
function FS(t) {
  return typeof t == 'boolean';
}
function PS(t) {
  return t && ns(t.canLoad);
}
function LS(t) {
  return t && ns(t.canActivate);
}
function jS(t) {
  return t && ns(t.canActivateChild);
}
function VS(t) {
  return t && ns(t.canDeactivate);
}
function US(t) {
  return t && ns(t.canMatch);
}
function Hy(t) {
  return t instanceof Zn || t?.name === 'EmptyError';
}
var bc = Symbol('INITIAL_VALUE');
function wo() {
  return He((t) =>
    Gl(t.map((e) => e.pipe($t(1), ql(bc)))).pipe(
      q((e) => {
        for (let n of e)
          if (n !== !0) {
            if (n === bc) return bc;
            if (n === !1 || BS(n)) return n;
          }
        return !0;
      }),
      gt((e) => e !== bc),
      $t(1),
    ),
  );
}
function BS(t) {
  return kn(t) || t instanceof bo;
}
function $y(t) {
  return t.aborted
    ? V(void 0).pipe($t(1))
    : new B((e) => {
        let n = () => {
          (e.next(), e.complete());
        };
        return (t.addEventListener('abort', n), () => t.removeEventListener('abort', n));
      });
}
function zy(t) {
  return Go($y(t));
}
function HS(t) {
  return Oe((e) => {
    let {
      targetSnapshot: n,
      currentSnapshot: r,
      guards: { canActivateChecks: o, canDeactivateChecks: i },
    } = e;
    return i.length === 0 && o.length === 0
      ? V(O(m({}, e), { guardsResult: !0 }))
      : $S(i, n, r).pipe(
          Oe((s) => (s && FS(s) ? zS(n, o, t) : V(s))),
          q((s) => O(m({}, e), { guardsResult: s })),
        );
  });
}
function $S(t, e, n) {
  return ie(t).pipe(
    Oe((r) => YS(r.component, r.route, n, e)),
    zt((r) => r !== !0, !0),
  );
}
function zS(t, e, n) {
  return ie(e).pipe(
    zr((r) => $r(WS(r.route.parent, n), GS(r.route, n), ZS(t, r.path), qS(t, r.route))),
    zt((r) => r !== !0, !0),
  );
}
function GS(t, e) {
  return (t !== null && e && e(new jc(t)), V(!0));
}
function WS(t, e) {
  return (t !== null && e && e(new Pc(t)), V(!0));
}
function qS(t, e) {
  let n = e.routeConfig ? e.routeConfig.canActivate : null;
  if (!n || n.length === 0) return V(!0);
  let r = n.map((o) =>
    Ho(() => {
      let i = e._environmentInjector,
        s = To(o, i),
        a = LS(s) ? s.canActivate(e, t) : _e(i, () => s(e, t));
      return Nr(a).pipe(zt());
    }),
  );
  return V(r).pipe(wo());
}
function ZS(t, e) {
  let n = e[e.length - 1],
    o = e
      .slice(0, e.length - 1)
      .reverse()
      .map((i) => RS(i))
      .filter((i) => i !== null)
      .map((i) =>
        Ho(() => {
          let s = i.guards.map((a) => {
            let c = i.node._environmentInjector,
              l = To(a, c),
              u = jS(l) ? l.canActivateChild(n, t) : _e(c, () => l(n, t));
            return Nr(u).pipe(zt());
          });
          return V(s).pipe(wo());
        }),
      );
  return V(o).pipe(wo());
}
function YS(t, e, n, r) {
  let o = e && e.routeConfig ? e.routeConfig.canDeactivate : null;
  if (!o || o.length === 0) return V(!0);
  let i = o.map((s) => {
    let a = e._environmentInjector,
      c = To(s, a),
      l = VS(c) ? c.canDeactivate(t, e, n, r) : _e(a, () => c(t, e, n, r));
    return Nr(l).pipe(zt());
  });
  return V(i).pipe(wo());
}
function QS(t, e, n, r, o) {
  let i = e.canLoad;
  if (i === void 0 || i.length === 0) return V(!0);
  let s = i.map((a) => {
    let c = To(a, t),
      l = PS(c) ? c.canLoad(e, n) : _e(t, () => c(e, n)),
      u = Nr(l);
    return o ? u.pipe(zy(o)) : u;
  });
  return V(s).pipe(wo(), Gy(r));
}
function Gy(t) {
  return Bl(
    ot((e) => {
      if (typeof e != 'boolean') throw Hc(t, e);
    }),
    q((e) => e === !0),
  );
}
function KS(t, e, n, r, o, i) {
  let s = e.canMatch;
  if (!s || s.length === 0) return V(!0);
  let a = s.map((c) => {
    let l = To(c, t),
      u = US(l) ? l.canMatch(e, n, o) : _e(t, () => l(e, n, o));
    return Nr(u).pipe(zy(i));
  });
  return V(a).pipe(wo(), Gy(r));
}
var on = class t extends Error {
    segmentGroup;
    constructor(e) {
      (super(), (this.segmentGroup = e || null), Object.setPrototypeOf(this, t.prototype));
    }
  },
  Xi = class t extends Error {
    urlTree;
    constructor(e) {
      (super(), (this.urlTree = e), Object.setPrototypeOf(this, t.prototype));
    }
  };
function JS(t) {
  throw new D(4e3, !1);
}
function XS(t) {
  throw Uy(!1, ke.GuardRejected);
}
var dh = class {
  urlSerializer;
  urlTree;
  constructor(e, n) {
    ((this.urlSerializer = e), (this.urlTree = n));
  }
  async lineralizeSegments(e, n) {
    let r = [],
      o = n.root;
    for (;;) {
      if (((r = r.concat(o.segments)), o.numberOfChildren === 0)) return r;
      if (o.numberOfChildren > 1 || !o.children[k]) throw JS(`${e.redirectTo}`);
      o = o.children[k];
    }
  }
  async applyRedirectCommands(e, n, r, o, i) {
    let s = await e0(n, o, i);
    if (s instanceof et) throw new Xi(s);
    let a = this.applyRedirectCreateUrlTree(s, this.urlSerializer.parse(s), e, r);
    if (s[0] === '/') throw new Xi(a);
    return a;
  }
  applyRedirectCreateUrlTree(e, n, r, o) {
    let i = this.createSegmentGroup(e, n.root, r, o);
    return new et(i, this.createQueryParams(n.queryParams, this.urlTree.queryParams), n.fragment);
  }
  createQueryParams(e, n) {
    let r = {};
    return (
      Object.entries(e).forEach(([o, i]) => {
        if (typeof i == 'string' && i[0] === ':') {
          let a = i.substring(1);
          r[o] = n[a];
        } else r[o] = i;
      }),
      r
    );
  }
  createSegmentGroup(e, n, r, o) {
    let i = this.createSegments(e, n.segments, r, o),
      s = {};
    return (
      Object.entries(n.children).forEach(([a, c]) => {
        s[a] = this.createSegmentGroup(e, c, r, o);
      }),
      new $(i, s)
    );
  }
  createSegments(e, n, r, o) {
    return n.map((i) => (i.path[0] === ':' ? this.findPosParam(e, i, o) : this.findOrReturn(i, r)));
  }
  findPosParam(e, n, r) {
    let o = r[n.path.substring(1)];
    if (!o) throw new D(4001, !1);
    return o;
  }
  findOrReturn(e, n) {
    let r = 0;
    for (let o of n) {
      if (o.path === e.path) return (n.splice(r), o);
      r++;
    }
    return e;
  }
};
function e0(t, e, n) {
  if (typeof t == 'string') return Promise.resolve(t);
  let r = t;
  return Tc(Nr(_e(n, () => r(e))));
}
function t0(t, e) {
  return (
    t.providers && !t._injector && (t._injector = Ai(t.providers, e, `Route: ${t.path}`)),
    t._injector ?? e
  );
}
function wt(t) {
  return t.outlet || k;
}
function n0(t, e) {
  let n = t.filter((r) => wt(r) === e);
  return (n.push(...t.filter((r) => wt(r) !== e)), n);
}
var fh = {
  matched: !1,
  consumedSegments: [],
  remainingSegments: [],
  parameters: {},
  positionalParamSegments: {},
};
function Wy(t) {
  return {
    routeConfig: t.routeConfig,
    url: t.url,
    params: t.params,
    queryParams: t.queryParams,
    fragment: t.fragment,
    data: t.data,
    outlet: t.outlet,
    title: t.title,
    paramMap: t.paramMap,
    queryParamMap: t.queryParamMap,
  };
}
function r0(t, e, n, r, o, i, s) {
  let a = qy(t, e, n);
  if (!a.matched) return V(a);
  let c = Wy(i(a));
  return ((r = t0(e, r)), KS(r, e, n, o, c, s).pipe(q((l) => (l === !0 ? a : m({}, fh)))));
}
function qy(t, e, n) {
  if (e.path === '')
    return e.pathMatch === 'full' && (t.hasChildren() || n.length > 0)
      ? m({}, fh)
      : {
          matched: !0,
          consumedSegments: [],
          remainingSegments: n,
          parameters: {},
          positionalParamSegments: {},
        };
  let o = (e.matcher || vy)(n, t, e);
  if (!o) return m({}, fh);
  let i = {};
  Object.entries(o.posParams ?? {}).forEach(([a, c]) => {
    i[a] = c.path;
  });
  let s = o.consumed.length > 0 ? m(m({}, i), o.consumed[o.consumed.length - 1].parameters) : i;
  return {
    matched: !0,
    consumedSegments: o.consumed,
    remainingSegments: n.slice(o.consumed.length),
    parameters: s,
    positionalParamSegments: o.posParams ?? {},
  };
}
function gy(t, e, n, r, o) {
  return n.length > 0 && s0(t, n, r, o)
    ? { segmentGroup: new $(e, i0(r, new $(n, t.children))), slicedSegments: [] }
    : n.length === 0 && a0(t, n, r)
      ? { segmentGroup: new $(t.segments, o0(t, n, r, t.children)), slicedSegments: n }
      : { segmentGroup: new $(t.segments, t.children), slicedSegments: n };
}
function o0(t, e, n, r) {
  let o = {};
  for (let i of n)
    if (Wc(t, e, i) && !r[wt(i)]) {
      let s = new $([], {});
      o[wt(i)] = s;
    }
  return m(m({}, r), o);
}
function i0(t, e) {
  let n = {};
  n[k] = e;
  for (let r of t)
    if (r.path === '' && wt(r) !== k) {
      let o = new $([], {});
      n[wt(r)] = o;
    }
  return n;
}
function s0(t, e, n, r) {
  return n.some((o) => (!Wc(t, e, o) || !(wt(o) !== k) ? !1 : !(r !== void 0 && wt(o) === r)));
}
function a0(t, e, n) {
  return n.some((r) => Wc(t, e, r));
}
function Wc(t, e, n) {
  return (t.hasChildren() || e.length > 0) && n.pathMatch === 'full' ? !1 : n.path === '';
}
function c0(t, e, n) {
  return e.length === 0 && !t.children[n];
}
var hh = class {};
async function l0(t, e, n, r, o, i, s = 'emptyOnly', a) {
  return new ph(t, e, n, r, o, s, i, a).recognize();
}
var u0 = 31,
  ph = class {
    injector;
    configLoader;
    rootComponentType;
    config;
    urlTree;
    paramsInheritanceStrategy;
    urlSerializer;
    abortSignal;
    applyRedirects;
    absoluteRedirectCount = 0;
    allowRedirects = !0;
    constructor(e, n, r, o, i, s, a, c) {
      ((this.injector = e),
        (this.configLoader = n),
        (this.rootComponentType = r),
        (this.config = o),
        (this.urlTree = i),
        (this.paramsInheritanceStrategy = s),
        (this.urlSerializer = a),
        (this.abortSignal = c),
        (this.applyRedirects = new dh(this.urlSerializer, this.urlTree)));
    }
    noMatchError(e) {
      return new D(4002, `'${e.segmentGroup}'`);
    }
    async recognize() {
      let e = gy(this.urlTree.root, [], [], this.config).segmentGroup,
        { children: n, rootSnapshot: r } = await this.match(e),
        o = new Xe(r, n),
        i = new Ki('', o),
        s = Ay(r, [], this.urlTree.queryParams, this.urlTree.fragment);
      return (
        (s.queryParams = this.urlTree.queryParams),
        (i.url = this.urlSerializer.serialize(s)),
        { state: i, tree: s }
      );
    }
    async match(e) {
      let n = new Co(
        [],
        Object.freeze({}),
        Object.freeze(m({}, this.urlTree.queryParams)),
        this.urlTree.fragment,
        Object.freeze({}),
        k,
        this.rootComponentType,
        null,
        {},
        this.injector,
      );
      try {
        return {
          children: await this.processSegmentGroup(this.injector, this.config, e, k, n),
          rootSnapshot: n,
        };
      } catch (r) {
        if (r instanceof Xi) return ((this.urlTree = r.urlTree), this.match(r.urlTree.root));
        throw r instanceof on ? this.noMatchError(r) : r;
      }
    }
    async processSegmentGroup(e, n, r, o, i) {
      if (r.segments.length === 0 && r.hasChildren()) return this.processChildren(e, n, r, i);
      let s = await this.processSegment(e, n, r, r.segments, o, !0, i);
      return s instanceof Xe ? [s] : [];
    }
    async processChildren(e, n, r, o) {
      let i = [];
      for (let c of Object.keys(r.children)) c === 'primary' ? i.unshift(c) : i.push(c);
      let s = [];
      for (let c of i) {
        let l = r.children[c],
          u = n0(n, c),
          d = await this.processSegmentGroup(e, u, l, c, o);
        s.push(...d);
      }
      let a = Zy(s);
      return (d0(a), a);
    }
    async processSegment(e, n, r, o, i, s, a) {
      for (let c of n)
        try {
          return await this.processSegmentAgainstRoute(c._injector ?? e, n, c, r, o, i, s, a);
        } catch (l) {
          if (l instanceof on || Hy(l)) continue;
          throw l;
        }
      if (c0(r, o, i)) return new hh();
      throw new on(r);
    }
    async processSegmentAgainstRoute(e, n, r, o, i, s, a, c) {
      if (wt(r) !== s && (s === k || !Wc(o, i, r))) throw new on(o);
      if (r.redirectTo === void 0) return this.matchSegmentAgainstRoute(e, o, r, i, s, c);
      if (this.allowRedirects && a)
        return this.expandSegmentAgainstRouteUsingRedirect(e, o, n, r, i, s, c);
      throw new on(o);
    }
    async expandSegmentAgainstRouteUsingRedirect(e, n, r, o, i, s, a) {
      let {
        matched: c,
        parameters: l,
        consumedSegments: u,
        positionalParamSegments: d,
        remainingSegments: f,
      } = qy(n, o, i);
      if (!c) throw new on(n);
      typeof o.redirectTo == 'string' &&
        o.redirectTo[0] === '/' &&
        (this.absoluteRedirectCount++,
        this.absoluteRedirectCount > u0 && (this.allowRedirects = !1));
      let h = this.createSnapshot(e, o, i, l, a);
      if (this.abortSignal.aborted) throw new Error(this.abortSignal.reason);
      let v = await this.applyRedirects.applyRedirectCommands(u, o.redirectTo, d, Wy(h), e),
        w = await this.applyRedirects.lineralizeSegments(o, v);
      return this.processSegment(e, r, n, w.concat(f), s, !1, a);
    }
    createSnapshot(e, n, r, o, i) {
      let s = new Co(
          r,
          o,
          Object.freeze(m({}, this.urlTree.queryParams)),
          this.urlTree.fragment,
          h0(n),
          wt(n),
          n.component ?? n._loadedComponent ?? null,
          n,
          p0(n),
          e,
        ),
        a = gh(s, i, this.paramsInheritanceStrategy);
      return ((s.params = Object.freeze(a.params)), (s.data = Object.freeze(a.data)), s);
    }
    async matchSegmentAgainstRoute(e, n, r, o, i, s) {
      if (this.abortSignal.aborted) throw new Error(this.abortSignal.reason);
      let a = (we) => this.createSnapshot(e, r, we.consumedSegments, we.parameters, s),
        c = await Tc(r0(n, r, o, e, this.urlSerializer, a, this.abortSignal));
      if ((r.path === '**' && (n.children = {}), !c?.matched)) throw new on(n);
      e = r._injector ?? e;
      let { routes: l } = await this.getChildConfig(e, r, o),
        u = r._loadedInjector ?? e,
        { parameters: d, consumedSegments: f, remainingSegments: h } = c,
        v = this.createSnapshot(e, r, f, d, s),
        { segmentGroup: w, slicedSegments: C } = gy(n, f, h, l, i);
      if (C.length === 0 && w.hasChildren()) {
        let we = await this.processChildren(u, l, w, v);
        return new Xe(v, we);
      }
      if (l.length === 0 && C.length === 0) return new Xe(v, []);
      let I = wt(r) === i,
        X = await this.processSegment(u, l, w, C, I ? k : i, !0, v);
      return new Xe(v, X instanceof Xe ? [X] : []);
    }
    async getChildConfig(e, n, r) {
      if (n.children) return { routes: n.children, injector: e };
      if (n.loadChildren) {
        if (n._loadedRoutes !== void 0) {
          let i = n._loadedNgModuleFactory;
          return (
            i && !n._loadedInjector && (n._loadedInjector = i.create(e).injector),
            { routes: n._loadedRoutes, injector: n._loadedInjector }
          );
        }
        if (this.abortSignal.aborted) throw new Error(this.abortSignal.reason);
        if (await Tc(QS(e, n, r, this.urlSerializer, this.abortSignal))) {
          let i = await this.configLoader.loadChildren(e, n);
          return (
            (n._loadedRoutes = i.routes),
            (n._loadedInjector = i.injector),
            (n._loadedNgModuleFactory = i.factory),
            i
          );
        }
        throw XS(n);
      }
      return { routes: [], injector: e };
    }
  };
function d0(t) {
  t.sort((e, n) =>
    e.value.outlet === k
      ? -1
      : n.value.outlet === k
        ? 1
        : e.value.outlet.localeCompare(n.value.outlet),
  );
}
function f0(t) {
  let e = t.value.routeConfig;
  return e && e.path === '';
}
function Zy(t) {
  let e = [],
    n = new Set();
  for (let r of t) {
    if (!f0(r)) {
      e.push(r);
      continue;
    }
    let o = e.find((i) => r.value.routeConfig === i.value.routeConfig);
    o !== void 0 ? (o.children.push(...r.children), n.add(o)) : e.push(r);
  }
  for (let r of n) {
    let o = Zy(r.children);
    e.push(new Xe(r.value, o));
  }
  return e.filter((r) => !n.has(r));
}
function h0(t) {
  return t.data || {};
}
function p0(t) {
  return t.resolve || {};
}
function g0(t, e, n, r, o, i, s) {
  return Oe(async (a) => {
    let { state: c, tree: l } = await l0(t, e, n, r, a.extractedUrl, o, i, s);
    return O(m({}, a), { targetSnapshot: c, urlAfterRedirects: l });
  });
}
function m0(t) {
  return Oe((e) => {
    let {
      targetSnapshot: n,
      guards: { canActivateChecks: r },
    } = e;
    if (!r.length) return V(e);
    let o = new Set(r.map((a) => a.route)),
      i = new Set();
    for (let a of o) if (!i.has(a)) for (let c of Yy(a)) i.add(c);
    let s = 0;
    return ie(i).pipe(
      zr((a) => (o.has(a) ? v0(a, n, t) : ((a.data = gh(a, a.parent, t).resolve), V(void 0)))),
      ot(() => s++),
      $s(1),
      Oe((a) => (s === i.size ? V(e) : Te)),
    );
  });
}
function Yy(t) {
  let e = t.children.map((n) => Yy(n)).flat();
  return [t, ...e];
}
function v0(t, e, n) {
  let r = t.routeConfig,
    o = t._resolve;
  return (
    r?.title !== void 0 && !Ly(r) && (o[es] = r.title),
    Ho(
      () => (
        (t.data = gh(t, t.parent, n).resolve),
        y0(o, t, e).pipe(q((i) => ((t._resolvedData = i), (t.data = m(m({}, t.data), i)), null)))
      ),
    )
  );
}
function y0(t, e, n) {
  let r = th(t);
  if (r.length === 0) return V({});
  let o = {};
  return ie(r).pipe(
    Oe((i) =>
      D0(t[i], e, n).pipe(
        zt(),
        ot((s) => {
          if (s instanceof bo) throw Hc(new Rn(), s);
          o[i] = s;
        }),
      ),
    ),
    $s(1),
    q(() => o),
    $o((i) => (Hy(i) ? Te : zl(i))),
  );
}
function D0(t, e, n) {
  let r = e._environmentInjector,
    o = To(t, r),
    i = o.resolve ? o.resolve(e, n) : _e(r, () => o(e, n));
  return Nr(i);
}
function my(t) {
  return He((e) => {
    let n = t(e);
    return n ? ie(n).pipe(q(() => e)) : V(e);
  });
}
var Dh = (() => {
    class t {
      buildTitle(n) {
        let r,
          o = n.root;
        for (; o !== void 0;)
          ((r = this.getResolvedTitleForRoute(o) ?? r),
            (o = o.children.find((i) => i.outlet === k)));
        return r;
      }
      getResolvedTitleForRoute(n) {
        return n.data[es];
      }
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: () => g(Qy), providedIn: 'root' });
    }
    return t;
  })(),
  Qy = (() => {
    class t extends Dh {
      title;
      constructor(n) {
        (super(), (this.title = n));
      }
      updateTitle(n) {
        let r = this.buildTitle(n);
        r !== void 0 && this.title.setTitle(r);
      }
      static ɵfac = function (r) {
        return new (r || t)(M(ly));
      };
      static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
    }
    return t;
  })(),
  Mo = new E('', { factory: () => ({}) }),
  rs = new E(''),
  Ky = (() => {
    class t {
      componentLoaders = new WeakMap();
      childrenLoaders = new WeakMap();
      onLoadStartListener;
      onLoadEndListener;
      compiler = g(Cf);
      async loadComponent(n, r) {
        if (this.componentLoaders.get(r)) return this.componentLoaders.get(r);
        if (r._loadedComponent) return Promise.resolve(r._loadedComponent);
        this.onLoadStartListener && this.onLoadStartListener(r);
        let o = (async () => {
          try {
            let i = await Dy(_e(n, () => r.loadComponent())),
              s = await eD(Xy(i));
            return (
              this.onLoadEndListener && this.onLoadEndListener(r),
              (r._loadedComponent = s),
              s
            );
          } finally {
            this.componentLoaders.delete(r);
          }
        })();
        return (this.componentLoaders.set(r, o), o);
      }
      loadChildren(n, r) {
        if (this.childrenLoaders.get(r)) return this.childrenLoaders.get(r);
        if (r._loadedRoutes)
          return Promise.resolve({ routes: r._loadedRoutes, injector: r._loadedInjector });
        this.onLoadStartListener && this.onLoadStartListener(r);
        let o = (async () => {
          try {
            let i = await Jy(r, this.compiler, n, this.onLoadEndListener);
            return (
              (r._loadedRoutes = i.routes),
              (r._loadedInjector = i.injector),
              (r._loadedNgModuleFactory = i.factory),
              i
            );
          } finally {
            this.childrenLoaders.delete(r);
          }
        })();
        return (this.childrenLoaders.set(r, o), o);
      }
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
    }
    return t;
  })();
async function Jy(t, e, n, r) {
  let o = await Dy(_e(n, () => t.loadChildren())),
    i = await eD(Xy(o)),
    s;
  (i instanceof Ya || Array.isArray(i) ? (s = i) : (s = await e.compileModuleAsync(i)), r && r(t));
  let a,
    c,
    l = !1,
    u;
  return (
    Array.isArray(s)
      ? ((c = s), (l = !0))
      : ((a = s.create(n).injector),
        (u = s),
        (c = a.get(rs, [], { optional: !0, self: !0 }).flat())),
    { routes: c.map(yh), injector: a, factory: u }
  );
}
function _0(t) {
  return t && typeof t == 'object' && 'default' in t;
}
function Xy(t) {
  return _0(t) ? t.default : t;
}
async function eD(t) {
  return t;
}
var qc = (() => {
    class t {
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: () => g(E0), providedIn: 'root' });
    }
    return t;
  })(),
  E0 = (() => {
    class t {
      shouldProcessUrl(n) {
        return !0;
      }
      extract(n) {
        return n;
      }
      merge(n, r) {
        return n;
      }
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
    }
    return t;
  })(),
  tD = new E('');
var C0 = () => {},
  nD = new E(''),
  rD = (() => {
    class t {
      currentNavigation = U(null, { equal: () => !1 });
      currentTransition = null;
      lastSuccessfulNavigation = U(null);
      events = new ne();
      transitionAbortWithErrorSubject = new ne();
      configLoader = g(Ky);
      environmentInjector = g(re);
      destroyRef = g(ut);
      urlSerializer = g(Io);
      rootContexts = g(So);
      location = g(ho);
      inputBindingEnabled = g(Gc, { optional: !0 }) !== null;
      titleStrategy = g(Dh);
      options = g(Mo, { optional: !0 }) || {};
      paramsInheritanceStrategy = this.options.paramsInheritanceStrategy || 'emptyOnly';
      urlHandlingStrategy = g(qc);
      createViewTransition = g(tD, { optional: !0 });
      navigationErrorHandler = g(nD, { optional: !0 });
      navigationId = 0;
      get hasRequestedNavigation() {
        return this.navigationId !== 0;
      }
      transitions;
      afterPreactivation = () => V(void 0);
      rootComponentType = null;
      destroyed = !1;
      constructor() {
        let n = (o) => this.events.next(new Oc(o)),
          r = (o) => this.events.next(new Fc(o));
        ((this.configLoader.onLoadEndListener = r),
          (this.configLoader.onLoadStartListener = n),
          this.destroyRef.onDestroy(() => {
            this.destroyed = !0;
          }));
      }
      complete() {
        this.transitions?.complete();
      }
      handleNavigationRequest(n) {
        let r = ++this.navigationId;
        Q(() => {
          this.transitions?.next(
            O(m({}, n), {
              extractedUrl: this.urlHandlingStrategy.extract(n.rawUrl),
              targetSnapshot: null,
              targetRouterState: null,
              guards: { canActivateChecks: [], canDeactivateChecks: [] },
              guardsResult: null,
              id: r,
              routesRecognizeHandler: {},
              beforeActivateHandler: {},
            }),
          );
        });
      }
      setupNavigations(n) {
        return (
          (this.transitions = new Se(null)),
          this.transitions.pipe(
            gt((r) => r !== null),
            He((r) => {
              let o = !1,
                i = new AbortController(),
                s = () => !o && this.currentTransition?.id === r.id;
              return V(r).pipe(
                He((a) => {
                  if (this.navigationId > r.id)
                    return (
                      this.cancelNavigationTransition(r, '', ke.SupersededByNewNavigation),
                      Te
                    );
                  this.currentTransition = r;
                  let c = this.lastSuccessfulNavigation();
                  this.currentNavigation.set({
                    id: a.id,
                    initialUrl: a.rawUrl,
                    extractedUrl: a.extractedUrl,
                    targetBrowserUrl:
                      typeof a.extras.browserUrl == 'string'
                        ? this.urlSerializer.parse(a.extras.browserUrl)
                        : a.extras.browserUrl,
                    trigger: a.source,
                    extras: a.extras,
                    previousNavigation: c ? O(m({}, c), { previousNavigation: null }) : null,
                    abort: () => i.abort(),
                    routesRecognizeHandler: a.routesRecognizeHandler,
                    beforeActivateHandler: a.beforeActivateHandler,
                  });
                  let l =
                      !n.navigated || this.isUpdatingInternalState() || this.isUpdatedBrowserUrl(),
                    u = a.extras.onSameUrlNavigation ?? n.onSameUrlNavigation;
                  if (!l && u !== 'reload')
                    return (
                      this.events.next(
                        new sn(
                          a.id,
                          this.urlSerializer.serialize(a.rawUrl),
                          '',
                          qi.IgnoredSameUrlNavigation,
                        ),
                      ),
                      a.resolve(!1),
                      Te
                    );
                  if (this.urlHandlingStrategy.shouldProcessUrl(a.rawUrl))
                    return V(a).pipe(
                      He(
                        (d) => (
                          this.events.next(
                            new Mr(
                              d.id,
                              this.urlSerializer.serialize(d.extractedUrl),
                              d.source,
                              d.restoredState,
                            ),
                          ),
                          d.id !== this.navigationId ? Te : Promise.resolve(d)
                        ),
                      ),
                      g0(
                        this.environmentInjector,
                        this.configLoader,
                        this.rootComponentType,
                        n.config,
                        this.urlSerializer,
                        this.paramsInheritanceStrategy,
                        i.signal,
                      ),
                      ot((d) => {
                        ((r.targetSnapshot = d.targetSnapshot),
                          (r.urlAfterRedirects = d.urlAfterRedirects),
                          this.currentNavigation.update(
                            (f) => ((f.finalUrl = d.urlAfterRedirects), f),
                          ),
                          this.events.next(new Yi()));
                      }),
                      He((d) =>
                        ie(r.routesRecognizeHandler.deferredHandle ?? V(void 0)).pipe(q(() => d)),
                      ),
                      ot(() => {
                        let d = new Zi(
                          a.id,
                          this.urlSerializer.serialize(a.extractedUrl),
                          this.urlSerializer.serialize(a.urlAfterRedirects),
                          a.targetSnapshot,
                        );
                        this.events.next(d);
                      }),
                    );
                  if (l && this.urlHandlingStrategy.shouldProcessUrl(a.currentRawUrl)) {
                    let { id: d, extractedUrl: f, source: h, restoredState: v, extras: w } = a,
                      C = new Mr(d, this.urlSerializer.serialize(f), h, v);
                    this.events.next(C);
                    let I = Fy(this.rootComponentType, this.environmentInjector).snapshot;
                    return (
                      (this.currentTransition = r =
                        O(m({}, a), {
                          targetSnapshot: I,
                          urlAfterRedirects: f,
                          extras: O(m({}, w), { skipLocationChange: !1, replaceUrl: !1 }),
                        })),
                      this.currentNavigation.update((X) => ((X.finalUrl = f), X)),
                      V(r)
                    );
                  } else
                    return (
                      this.events.next(
                        new sn(
                          a.id,
                          this.urlSerializer.serialize(a.extractedUrl),
                          '',
                          qi.IgnoredByUrlHandlingStrategy,
                        ),
                      ),
                      a.resolve(!1),
                      Te
                    );
                }),
                q((a) => {
                  let c = new Nc(
                    a.id,
                    this.urlSerializer.serialize(a.extractedUrl),
                    this.urlSerializer.serialize(a.urlAfterRedirects),
                    a.targetSnapshot,
                  );
                  return (
                    this.events.next(c),
                    (this.currentTransition = r =
                      O(m({}, a), {
                        guards: xS(a.targetSnapshot, a.currentSnapshot, this.rootContexts),
                      })),
                    r
                  );
                }),
                HS((a) => this.events.next(a)),
                He((a) => {
                  if (
                    ((r.guardsResult = a.guardsResult),
                    a.guardsResult && typeof a.guardsResult != 'boolean')
                  )
                    throw Hc(this.urlSerializer, a.guardsResult);
                  let c = new xc(
                    a.id,
                    this.urlSerializer.serialize(a.extractedUrl),
                    this.urlSerializer.serialize(a.urlAfterRedirects),
                    a.targetSnapshot,
                    !!a.guardsResult,
                  );
                  if ((this.events.next(c), !s())) return Te;
                  if (!a.guardsResult)
                    return (this.cancelNavigationTransition(a, '', ke.GuardRejected), Te);
                  if (a.guards.canActivateChecks.length === 0) return V(a);
                  let l = new Rc(
                    a.id,
                    this.urlSerializer.serialize(a.extractedUrl),
                    this.urlSerializer.serialize(a.urlAfterRedirects),
                    a.targetSnapshot,
                  );
                  if ((this.events.next(l), !s())) return Te;
                  let u = !1;
                  return V(a).pipe(
                    m0(this.paramsInheritanceStrategy),
                    ot({
                      next: () => {
                        u = !0;
                        let d = new kc(
                          a.id,
                          this.urlSerializer.serialize(a.extractedUrl),
                          this.urlSerializer.serialize(a.urlAfterRedirects),
                          a.targetSnapshot,
                        );
                        this.events.next(d);
                      },
                      complete: () => {
                        u || this.cancelNavigationTransition(a, '', ke.NoDataFromResolver);
                      },
                    }),
                  );
                }),
                my((a) => {
                  let c = (u) => {
                      let d = [];
                      if (u.routeConfig?._loadedComponent)
                        u.component = u.routeConfig?._loadedComponent;
                      else if (u.routeConfig?.loadComponent) {
                        let f = u._environmentInjector;
                        d.push(
                          this.configLoader.loadComponent(f, u.routeConfig).then((h) => {
                            u.component = h;
                          }),
                        );
                      }
                      for (let f of u.children) d.push(...c(f));
                      return d;
                    },
                    l = c(a.targetSnapshot.root);
                  return l.length === 0 ? V(a) : ie(Promise.all(l).then(() => a));
                }),
                my(() => this.afterPreactivation()),
                He(() => {
                  let { currentSnapshot: a, targetSnapshot: c } = r,
                    l = this.createViewTransition?.(this.environmentInjector, a.root, c.root);
                  return l ? ie(l).pipe(q(() => r)) : V(r);
                }),
                $t(1),
                He((a) => {
                  let c = TS(n.routeReuseStrategy, a.targetSnapshot, a.currentRouterState);
                  ((this.currentTransition = r = a = O(m({}, a), { targetRouterState: c })),
                    this.currentNavigation.update((u) => ((u.targetRouterState = c), u)),
                    this.events.next(new _o()));
                  let l = r.beforeActivateHandler.deferredHandle;
                  return l ? ie(l.then(() => a)) : V(a);
                }),
                ot((a) => {
                  (new uh(
                    n.routeReuseStrategy,
                    r.targetRouterState,
                    r.currentRouterState,
                    (c) => this.events.next(c),
                    this.inputBindingEnabled,
                  ).activate(this.rootContexts),
                    s() &&
                      ((o = !0),
                      this.currentNavigation.update((c) => ((c.abort = C0), c)),
                      this.lastSuccessfulNavigation.set(Q(this.currentNavigation)),
                      this.events.next(
                        new jt(
                          a.id,
                          this.urlSerializer.serialize(a.extractedUrl),
                          this.urlSerializer.serialize(a.urlAfterRedirects),
                        ),
                      ),
                      this.titleStrategy?.updateTitle(a.targetRouterState.snapshot),
                      a.resolve(!0)));
                }),
                Go(
                  $y(i.signal).pipe(
                    gt(() => !o && !r.targetRouterState),
                    ot(() => {
                      this.cancelNavigationTransition(r, i.signal.reason + '', ke.Aborted);
                    }),
                  ),
                ),
                ot({
                  complete: () => {
                    o = !0;
                  },
                }),
                Go(
                  this.transitionAbortWithErrorSubject.pipe(
                    ot((a) => {
                      throw a;
                    }),
                  ),
                ),
                zo(() => {
                  (i.abort(),
                    o || this.cancelNavigationTransition(r, '', ke.SupersededByNewNavigation),
                    this.currentTransition?.id === r.id &&
                      (this.currentNavigation.set(null), (this.currentTransition = null)));
                }),
                $o((a) => {
                  if (((o = !0), this.destroyed)) return (r.resolve(!1), Te);
                  if (By(a))
                    (this.events.next(
                      new ft(
                        r.id,
                        this.urlSerializer.serialize(r.extractedUrl),
                        a.message,
                        a.cancellationCode,
                      ),
                    ),
                      NS(a)
                        ? this.events.next(new Eo(a.url, a.navigationBehaviorOptions))
                        : r.resolve(!1));
                  else {
                    let c = new Ar(
                      r.id,
                      this.urlSerializer.serialize(r.extractedUrl),
                      a,
                      r.targetSnapshot ?? void 0,
                    );
                    try {
                      let l = _e(this.environmentInjector, () => this.navigationErrorHandler?.(c));
                      if (l instanceof bo) {
                        let { message: u, cancellationCode: d } = Hc(this.urlSerializer, l);
                        (this.events.next(
                          new ft(r.id, this.urlSerializer.serialize(r.extractedUrl), u, d),
                        ),
                          this.events.next(new Eo(l.redirectTo, l.navigationBehaviorOptions)));
                      } else throw (this.events.next(c), a);
                    } catch (l) {
                      this.options.resolveNavigationPromiseOnError ? r.resolve(!1) : r.reject(l);
                    }
                  }
                  return Te;
                }),
              );
            }),
          )
        );
      }
      cancelNavigationTransition(n, r, o) {
        let i = new ft(n.id, this.urlSerializer.serialize(n.extractedUrl), r, o);
        (this.events.next(i), n.resolve(!1));
      }
      isUpdatingInternalState() {
        return (
          this.currentTransition?.extractedUrl.toString() !==
          this.currentTransition?.currentUrlTree.toString()
        );
      }
      isUpdatedBrowserUrl() {
        let n = this.urlHandlingStrategy.extract(this.urlSerializer.parse(this.location.path(!0))),
          r = Q(this.currentNavigation),
          o = r?.targetBrowserUrl ?? r?.extractedUrl;
        return n.toString() !== o?.toString() && !r?.extras.skipLocationChange;
      }
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
    }
    return t;
  })();
function b0(t) {
  return t !== zi;
}
var oD = new E('');
var iD = (() => {
    class t {
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: () => g(w0), providedIn: 'root' });
    }
    return t;
  })(),
  zc = class {
    shouldDetach(e) {
      return !1;
    }
    store(e, n) {}
    shouldAttach(e) {
      return !1;
    }
    retrieve(e) {
      return null;
    }
    shouldReuseRoute(e, n) {
      return e.routeConfig === n.routeConfig;
    }
    shouldDestroyInjector(e) {
      return !0;
    }
  },
  w0 = (() => {
    class t extends zc {
      static ɵfac = (() => {
        let n;
        return function (o) {
          return (n || (n = pr(t)))(o || t);
        };
      })();
      static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
    }
    return t;
  })(),
  Zc = (() => {
    class t {
      urlSerializer = g(Io);
      options = g(Mo, { optional: !0 }) || {};
      canceledNavigationResolution = this.options.canceledNavigationResolution || 'replace';
      location = g(ho);
      urlHandlingStrategy = g(qc);
      urlUpdateStrategy = this.options.urlUpdateStrategy || 'deferred';
      currentUrlTree = new et();
      getCurrentUrlTree() {
        return this.currentUrlTree;
      }
      rawUrlTree = this.currentUrlTree;
      getRawUrlTree() {
        return this.rawUrlTree;
      }
      createBrowserPath({ finalUrl: n, initialUrl: r, targetBrowserUrl: o }) {
        let i = n !== void 0 ? this.urlHandlingStrategy.merge(n, r) : r,
          s = o ?? i;
        return s instanceof et ? this.urlSerializer.serialize(s) : s;
      }
      routerUrlState(n) {
        return n?.targetBrowserUrl === void 0 || n?.finalUrl === void 0
          ? {}
          : { ɵrouterUrl: this.urlSerializer.serialize(n.finalUrl) };
      }
      commitTransition({ targetRouterState: n, finalUrl: r, initialUrl: o }) {
        r && n
          ? ((this.currentUrlTree = r),
            (this.rawUrlTree = this.urlHandlingStrategy.merge(r, o)),
            (this.routerState = n))
          : (this.rawUrlTree = o);
      }
      routerState = Fy(null, g(re));
      getRouterState() {
        return this.routerState;
      }
      _stateMemento = this.createStateMemento();
      get stateMemento() {
        return this._stateMemento;
      }
      updateStateMemento() {
        this._stateMemento = this.createStateMemento();
      }
      createStateMemento() {
        return {
          rawUrlTree: this.rawUrlTree,
          currentUrlTree: this.currentUrlTree,
          routerState: this.routerState,
        };
      }
      restoredState() {
        return this.location.getState();
      }
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: () => g(I0), providedIn: 'root' });
    }
    return t;
  })(),
  I0 = (() => {
    class t extends Zc {
      currentPageId = 0;
      lastSuccessfulId = -1;
      get browserPageId() {
        return this.canceledNavigationResolution !== 'computed'
          ? this.currentPageId
          : (this.restoredState()?.ɵrouterPageId ?? this.currentPageId);
      }
      registerNonRouterCurrentEntryChangeListener(n) {
        return this.location.subscribe((r) => {
          r.type === 'popstate' &&
            setTimeout(() => {
              n(r.url, r.state, 'popstate', { replaceUrl: !0 });
            });
        });
      }
      handleRouterEvent(n, r) {
        n instanceof Mr
          ? this.updateStateMemento()
          : n instanceof sn
            ? this.commitTransition(r)
            : n instanceof Zi
              ? this.urlUpdateStrategy === 'eager' &&
                (r.extras.skipLocationChange || this.setBrowserUrl(this.createBrowserPath(r), r))
              : n instanceof _o
                ? (this.commitTransition(r),
                  this.urlUpdateStrategy === 'deferred' &&
                    !r.extras.skipLocationChange &&
                    this.setBrowserUrl(this.createBrowserPath(r), r))
                : n instanceof ft && !Oy(n)
                  ? this.restoreHistory(r)
                  : n instanceof Ar
                    ? this.restoreHistory(r, !0)
                    : n instanceof jt &&
                      ((this.lastSuccessfulId = n.id), (this.currentPageId = this.browserPageId));
      }
      setBrowserUrl(n, r) {
        let { extras: o, id: i } = r,
          { replaceUrl: s, state: a } = o;
        if (this.location.isCurrentPathEqualTo(n) || s) {
          let c = this.browserPageId,
            l = m(m({}, a), this.generateNgRouterState(i, c, r));
          this.location.replaceState(n, '', l);
        } else {
          let c = m(m({}, a), this.generateNgRouterState(i, this.browserPageId + 1, r));
          this.location.go(n, '', c);
        }
      }
      restoreHistory(n, r = !1) {
        if (this.canceledNavigationResolution === 'computed') {
          let o = this.browserPageId,
            i = this.currentPageId - o;
          i !== 0
            ? this.location.historyGo(i)
            : this.getCurrentUrlTree() === n.finalUrl &&
              i === 0 &&
              (this.resetInternalState(n), this.resetUrlToCurrentUrlTree());
        } else
          this.canceledNavigationResolution === 'replace' &&
            (r && this.resetInternalState(n), this.resetUrlToCurrentUrlTree());
      }
      resetInternalState({ finalUrl: n }) {
        ((this.routerState = this.stateMemento.routerState),
          (this.currentUrlTree = this.stateMemento.currentUrlTree),
          (this.rawUrlTree = this.urlHandlingStrategy.merge(
            this.currentUrlTree,
            n ?? this.rawUrlTree,
          )));
      }
      resetUrlToCurrentUrlTree() {
        this.location.replaceState(
          this.urlSerializer.serialize(this.getRawUrlTree()),
          '',
          this.generateNgRouterState(this.lastSuccessfulId, this.currentPageId),
        );
      }
      generateNgRouterState(n, r, o) {
        return this.canceledNavigationResolution === 'computed'
          ? m({ navigationId: n, ɵrouterPageId: r }, this.routerUrlState(o))
          : m({ navigationId: n }, this.routerUrlState(o));
      }
      static ɵfac = (() => {
        let n;
        return function (o) {
          return (n || (n = pr(t)))(o || t);
        };
      })();
      static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
    }
    return t;
  })();
function _h(t, e) {
  t.events
    .pipe(
      gt((n) => n instanceof jt || n instanceof ft || n instanceof Ar || n instanceof sn),
      q((n) =>
        n instanceof jt || n instanceof sn
          ? 0
          : (
                n instanceof ft
                  ? n.code === ke.Redirect || n.code === ke.SupersededByNewNavigation
                  : !1
              )
            ? 2
            : 1,
      ),
      gt((n) => n !== 2),
      $t(1),
    )
    .subscribe(() => {
      e();
    });
}
var On = (() => {
  class t {
    get currentUrlTree() {
      return this.stateManager.getCurrentUrlTree();
    }
    get rawUrlTree() {
      return this.stateManager.getRawUrlTree();
    }
    disposed = !1;
    nonRouterCurrentEntryChangeSubscription;
    console = g(df);
    stateManager = g(Zc);
    options = g(Mo, { optional: !0 }) || {};
    pendingTasks = g(Qt);
    urlUpdateStrategy = this.options.urlUpdateStrategy || 'deferred';
    navigationTransitions = g(rD);
    urlSerializer = g(Io);
    location = g(ho);
    urlHandlingStrategy = g(qc);
    injector = g(re);
    _events = new ne();
    get events() {
      return this._events;
    }
    get routerState() {
      return this.stateManager.getRouterState();
    }
    navigated = !1;
    routeReuseStrategy = g(iD);
    injectorCleanup = g(oD, { optional: !0 });
    onSameUrlNavigation = this.options.onSameUrlNavigation || 'ignore';
    config = g(rs, { optional: !0 })?.flat() ?? [];
    componentInputBindingEnabled = !!g(Gc, { optional: !0 });
    currentNavigation = this.navigationTransitions.currentNavigation.asReadonly();
    constructor() {
      (this.resetConfig(this.config),
        this.navigationTransitions.setupNavigations(this).subscribe({ error: (n) => {} }),
        this.subscribeToNavigationEvents());
    }
    eventsSubscription = new Ie();
    subscribeToNavigationEvents() {
      let n = this.navigationTransitions.events.subscribe((r) => {
        try {
          let o = this.navigationTransitions.currentTransition,
            i = Q(this.navigationTransitions.currentNavigation);
          if (o !== null && i !== null) {
            if (
              (this.stateManager.handleRouterEvent(r, i),
              r instanceof ft && r.code !== ke.Redirect && r.code !== ke.SupersededByNewNavigation)
            )
              this.navigated = !0;
            else if (r instanceof jt)
              ((this.navigated = !0),
                this.injectorCleanup?.(this.routeReuseStrategy, this.routerState, this.config));
            else if (r instanceof Eo) {
              let s = r.navigationBehaviorOptions,
                a = this.urlHandlingStrategy.merge(r.url, o.currentRawUrl),
                c = m(
                  {
                    scroll: o.extras.scroll,
                    browserUrl: o.extras.browserUrl,
                    info: o.extras.info,
                    skipLocationChange: o.extras.skipLocationChange,
                    replaceUrl:
                      o.extras.replaceUrl || this.urlUpdateStrategy === 'eager' || b0(o.source),
                  },
                  s,
                );
              this.scheduleNavigation(a, zi, null, c, {
                resolve: o.resolve,
                reject: o.reject,
                promise: o.promise,
              });
            }
          }
          IS(r) && this._events.next(r);
        } catch (o) {
          this.navigationTransitions.transitionAbortWithErrorSubject.next(o);
        }
      });
      this.eventsSubscription.add(n);
    }
    resetRootComponentType(n) {
      ((this.routerState.root.component = n), (this.navigationTransitions.rootComponentType = n));
    }
    initialNavigation() {
      (this.setUpLocationChangeListener(),
        this.navigationTransitions.hasRequestedNavigation ||
          this.navigateToSyncWithBrowser(
            this.location.path(!0),
            zi,
            this.stateManager.restoredState(),
            { replaceUrl: !0 },
          ));
    }
    setUpLocationChangeListener() {
      this.nonRouterCurrentEntryChangeSubscription ??=
        this.stateManager.registerNonRouterCurrentEntryChangeListener((n, r, o, i) => {
          this.navigateToSyncWithBrowser(n, o, r, i);
        });
    }
    navigateToSyncWithBrowser(n, r, o, i) {
      let s = o?.navigationId ? o : null,
        a = o?.ɵrouterUrl ?? n;
      if ((o?.ɵrouterUrl && (i = O(m({}, i), { browserUrl: n })), o)) {
        let l = m({}, o);
        (delete l.navigationId,
          delete l.ɵrouterPageId,
          delete l.ɵrouterUrl,
          Object.keys(l).length !== 0 && (i.state = l));
      }
      let c = this.parseUrl(a);
      this.scheduleNavigation(c, r, s, i).catch((l) => {
        this.disposed || this.injector.get(Qe)(l);
      });
    }
    get url() {
      return this.serializeUrl(this.currentUrlTree);
    }
    getCurrentNavigation() {
      return Q(this.navigationTransitions.currentNavigation);
    }
    get lastSuccessfulNavigation() {
      return this.navigationTransitions.lastSuccessfulNavigation;
    }
    resetConfig(n) {
      ((this.config = n.map(yh)), (this.navigated = !1));
    }
    ngOnDestroy() {
      this.dispose();
    }
    dispose() {
      (this._events.unsubscribe(),
        this.navigationTransitions.complete(),
        this.nonRouterCurrentEntryChangeSubscription?.unsubscribe(),
        (this.nonRouterCurrentEntryChangeSubscription = void 0),
        (this.disposed = !0),
        this.eventsSubscription.unsubscribe());
    }
    createUrlTree(n, r = {}) {
      let {
          relativeTo: o,
          queryParams: i,
          fragment: s,
          queryParamsHandling: a,
          preserveFragment: c,
        } = r,
        l = c ? this.currentUrlTree.fragment : s,
        u = null;
      switch (a ?? this.options.defaultQueryParamsHandling) {
        case 'merge':
          u = m(m({}, this.currentUrlTree.queryParams), i);
          break;
        case 'preserve':
          u = this.currentUrlTree.queryParams;
          break;
        default:
          u = i || null;
      }
      u !== null && (u = this.removeEmptyProps(u));
      let d;
      try {
        let f = o ? o.snapshot : this.routerState.snapshot.root;
        d = Ny(f);
      } catch {
        ((typeof n[0] != 'string' || n[0][0] !== '/') && (n = []), (d = this.currentUrlTree.root));
      }
      return xy(d, n, u, l ?? null, this.urlSerializer);
    }
    navigateByUrl(n, r = { skipLocationChange: !1 }) {
      let o = kn(n) ? n : this.parseUrl(n),
        i = this.urlHandlingStrategy.merge(o, this.rawUrlTree);
      return this.scheduleNavigation(i, zi, null, r);
    }
    navigate(n, r = { skipLocationChange: !1 }) {
      return (S0(n), this.navigateByUrl(this.createUrlTree(n, r), r));
    }
    serializeUrl(n) {
      return this.urlSerializer.serialize(n);
    }
    parseUrl(n) {
      try {
        return this.urlSerializer.parse(n);
      } catch {
        return (this.console.warn(fn(4018, !1)), this.urlSerializer.parse('/'));
      }
    }
    isActive(n, r) {
      let o;
      if ((r === !0 ? (o = m({}, Ey)) : r === !1 ? (o = m({}, nh)) : (o = m(m({}, nh), r)), kn(n)))
        return uy(this.currentUrlTree, n, o);
      let i = this.parseUrl(n);
      return uy(this.currentUrlTree, i, o);
    }
    removeEmptyProps(n) {
      return Object.entries(n).reduce((r, [o, i]) => (i != null && (r[o] = i), r), {});
    }
    scheduleNavigation(n, r, o, i, s) {
      if (this.disposed) return Promise.resolve(!1);
      let a, c, l;
      s
        ? ((a = s.resolve), (c = s.reject), (l = s.promise))
        : (l = new Promise((d, f) => {
            ((a = d), (c = f));
          }));
      let u = this.pendingTasks.add();
      return (
        _h(this, () => {
          queueMicrotask(() => this.pendingTasks.remove(u));
        }),
        this.navigationTransitions.handleNavigationRequest({
          source: r,
          restoredState: o,
          currentUrlTree: this.currentUrlTree,
          currentRawUrl: this.currentUrlTree,
          rawUrl: n,
          extras: i,
          resolve: a,
          reject: c,
          promise: l,
          currentSnapshot: this.routerState.snapshot,
          currentRouterState: this.routerState,
        }),
        l.catch(Promise.reject.bind(Promise))
      );
    }
    static ɵfac = function (r) {
      return new (r || t)();
    };
    static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
  }
  return t;
})();
function S0(t) {
  for (let e = 0; e < t.length; e++) if (t[e] == null) throw new D(4008, !1);
}
var A0 = (() => {
    class t {
      router = g(On);
      stateManager = g(Zc);
      fragment = U('');
      queryParams = U({});
      path = U('');
      serializer = g(Io);
      constructor() {
        (this.updateState(),
          this.router.events?.subscribe((n) => {
            n instanceof jt && this.updateState();
          }));
      }
      updateState() {
        let { fragment: n, root: r, queryParams: o } = this.stateManager.getCurrentUrlTree();
        (this.fragment.set(n),
          this.queryParams.set(o),
          this.path.set(this.serializer.serialize(new et(r))));
      }
      static ɵfac = function (r) {
        return new (r || t)();
      };
      static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
    }
    return t;
  })(),
  Ao = (() => {
    class t {
      router;
      route;
      tabIndexAttribute;
      renderer;
      el;
      locationStrategy;
      hrefAttributeValue = g(new oc('href'), { optional: !0 });
      reactiveHref = bf(() =>
        this.isAnchorElement ? this.computeHref(this._urlTree()) : this.hrefAttributeValue,
      );
      get href() {
        return Q(this.reactiveHref);
      }
      set href(n) {
        this.reactiveHref.set(n);
      }
      set target(n) {
        this._target.set(n);
      }
      get target() {
        return Q(this._target);
      }
      _target = U(void 0);
      set queryParams(n) {
        this._queryParams.set(n);
      }
      get queryParams() {
        return Q(this._queryParams);
      }
      _queryParams = U(void 0, { equal: () => !1 });
      set fragment(n) {
        this._fragment.set(n);
      }
      get fragment() {
        return Q(this._fragment);
      }
      _fragment = U(void 0);
      set queryParamsHandling(n) {
        this._queryParamsHandling.set(n);
      }
      get queryParamsHandling() {
        return Q(this._queryParamsHandling);
      }
      _queryParamsHandling = U(void 0);
      set state(n) {
        this._state.set(n);
      }
      get state() {
        return Q(this._state);
      }
      _state = U(void 0, { equal: () => !1 });
      set info(n) {
        this._info.set(n);
      }
      get info() {
        return Q(this._info);
      }
      _info = U(void 0, { equal: () => !1 });
      set relativeTo(n) {
        this._relativeTo.set(n);
      }
      get relativeTo() {
        return Q(this._relativeTo);
      }
      _relativeTo = U(void 0);
      set preserveFragment(n) {
        this._preserveFragment.set(n);
      }
      get preserveFragment() {
        return Q(this._preserveFragment);
      }
      _preserveFragment = U(!1);
      set skipLocationChange(n) {
        this._skipLocationChange.set(n);
      }
      get skipLocationChange() {
        return Q(this._skipLocationChange);
      }
      _skipLocationChange = U(!1);
      set replaceUrl(n) {
        this._replaceUrl.set(n);
      }
      get replaceUrl() {
        return Q(this._replaceUrl);
      }
      _replaceUrl = U(!1);
      isAnchorElement;
      onChanges = new ne();
      applicationErrorHandler = g(Qe);
      options = g(Mo, { optional: !0 });
      reactiveRouterState = g(A0);
      constructor(n, r, o, i, s, a) {
        ((this.router = n),
          (this.route = r),
          (this.tabIndexAttribute = o),
          (this.renderer = i),
          (this.el = s),
          (this.locationStrategy = a));
        let c = s.nativeElement.tagName?.toLowerCase();
        this.isAnchorElement =
          c === 'a' ||
          c === 'area' ||
          !!(
            typeof customElements == 'object' &&
            customElements.get(c)?.observedAttributes?.includes?.('href')
          );
      }
      setTabIndexIfNotOnNativeEl(n) {
        this.tabIndexAttribute != null ||
          this.isAnchorElement ||
          this.applyAttributeValue('tabindex', n);
      }
      ngOnChanges(n) {
        this.onChanges.next(this);
      }
      routerLinkInput = U(null);
      set routerLink(n) {
        n == null
          ? (this.routerLinkInput.set(null), this.setTabIndexIfNotOnNativeEl(null))
          : (kn(n)
              ? this.routerLinkInput.set(n)
              : this.routerLinkInput.set(Array.isArray(n) ? n : [n]),
            this.setTabIndexIfNotOnNativeEl('0'));
      }
      onClick(n, r, o, i, s) {
        let a = this._urlTree();
        if (
          a === null ||
          (this.isAnchorElement &&
            (n !== 0 ||
              r ||
              o ||
              i ||
              s ||
              (typeof this.target == 'string' && this.target != '_self')))
        )
          return !0;
        let c = {
          skipLocationChange: this.skipLocationChange,
          replaceUrl: this.replaceUrl,
          state: this.state,
          info: this.info,
        };
        return (
          this.router.navigateByUrl(a, c)?.catch((l) => {
            this.applicationErrorHandler(l);
          }),
          !this.isAnchorElement
        );
      }
      ngOnDestroy() {}
      applyAttributeValue(n, r) {
        let o = this.renderer,
          i = this.el.nativeElement;
        r !== null ? o.setAttribute(i, n, r) : o.removeAttribute(i, n);
      }
      _urlTree = Tn(
        () => {
          (this.reactiveRouterState.path(),
            this._preserveFragment() && this.reactiveRouterState.fragment());
          let n = (o) => o === 'preserve' || o === 'merge';
          (n(this._queryParamsHandling()) || n(this.options?.defaultQueryParamsHandling)) &&
            this.reactiveRouterState.queryParams();
          let r = this.routerLinkInput();
          return r === null || !this.router.createUrlTree
            ? null
            : kn(r)
              ? r
              : this.router.createUrlTree(r, {
                  relativeTo: this._relativeTo() !== void 0 ? this._relativeTo() : this.route,
                  queryParams: this._queryParams(),
                  fragment: this._fragment(),
                  queryParamsHandling: this._queryParamsHandling(),
                  preserveFragment: this._preserveFragment(),
                });
        },
        { equal: (n, r) => this.computeHref(n) === this.computeHref(r) },
      );
      get urlTree() {
        return Q(this._urlTree);
      }
      computeHref(n) {
        return n !== null && this.locationStrategy
          ? (this.locationStrategy?.prepareExternalUrl(this.router.serializeUrl(n)) ?? '')
          : null;
      }
      static ɵfac = function (r) {
        return new (r || t)(j(On), j(It), bi('tabindex'), j(mr), j(Ke), j(fo));
      };
      static ɵdir = Re({
        type: t,
        selectors: [['', 'routerLink', '']],
        hostVars: 2,
        hostBindings: function (r, o) {
          (r & 1 &&
            Y('click', function (s) {
              return o.onClick(s.button, s.ctrlKey, s.shiftKey, s.altKey, s.metaKey);
            }),
            r & 2 && Ni('href', o.reactiveHref(), qd)('target', o._target()));
        },
        inputs: {
          target: 'target',
          queryParams: 'queryParams',
          fragment: 'fragment',
          queryParamsHandling: 'queryParamsHandling',
          state: 'state',
          info: 'info',
          relativeTo: 'relativeTo',
          preserveFragment: [2, 'preserveFragment', 'preserveFragment', lo],
          skipLocationChange: [2, 'skipLocationChange', 'skipLocationChange', lo],
          replaceUrl: [2, 'replaceUrl', 'replaceUrl', lo],
          routerLink: 'routerLink',
        },
        features: [wn],
      });
    }
    return t;
  })();
var N0 = new E('');
function os(t, ...e) {
  return gn([
    { provide: rs, multi: !0, useValue: t },
    [],
    { provide: It, useFactory: x0 },
    { provide: Qa, multi: !0, useFactory: R0 },
    e.map((n) => n.ɵproviders),
  ]);
}
function x0() {
  return g(On).routerState.root;
}
function R0() {
  let t = g(Ge);
  return (e) => {
    let n = t.get(Dr);
    if (e !== n.components[0]) return;
    let r = t.get(On),
      o = t.get(k0);
    (t.get(O0) === 1 && r.initialNavigation(),
      t.get(F0, null, { optional: !0 })?.setUpPreloading(),
      t.get(N0, null, { optional: !0 })?.init(),
      r.resetRootComponentType(n.componentTypes[0]),
      o.closed || (o.next(), o.complete(), o.unsubscribe()));
  };
}
var k0 = new E('', { factory: () => new ne() }),
  O0 = new E('', { factory: () => 1 });
var F0 = new E('');
var Fn = class t {
  constructor(e) {
    this.element = e;
  }
  element;
  letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  scramble() {
    this.element.nativeElement.querySelectorAll('.scramble-target').forEach((n) => {
      let r = n.__scrambleInterval;
      r && clearInterval(r);
      let o = n.__scrambleOriginal;
      o === void 0 && ((o = n.textContent ?? ''), (n.__scrambleOriginal = o));
      let i = 0,
        s = setInterval(() => {
          ((n.textContent = o
            .split('')
            .map((a, c) =>
              c < i
                ? o[c]
                : /[A-Za-z]/.test(a)
                  ? this.letters[Math.floor(Math.random() * this.letters.length)]
                  : String(Math.floor(Math.random() * 10)),
            )
            .join('')),
            i >= o.length && clearInterval(s),
            (i += 1 / 3));
        }, 30);
      n.__scrambleInterval = s;
    });
  }
  static ɵfac = function (n) {
    return new (n || t)(j(Ke));
  };
  static ɵdir = Re({
    type: t,
    selectors: [['', 'appScramble', '']],
    hostBindings: function (n, r) {
      n & 1 &&
        Y('mouseenter', function () {
          return r.scramble();
        });
    },
  });
};
var an = {
  production: !1,
  backendUrl: 'http://localhost:3001/api',
  moviesFolder: 'C:/Users/panag/Desktop/Films',
};
function is() {
  if (typeof localStorage < 'u') {
    let t = localStorage.getItem('moviesFolder');
    if (t !== null && t.trim().length > 0) return t.trim();
  }
  return an.moviesFolder;
}
var No = class t {
  constructor(e) {
    this.http = e;
  }
  http;
  getMovies() {
    return this.http.get(`${an.backendUrl}/movies?folder=${encodeURIComponent(is())}`);
  }
  getMovieById(e) {
    return this.http.get(
      `${an.backendUrl}/movies/${encodeURIComponent(e)}?folder=${encodeURIComponent(is())}`,
    );
  }
  getMovieByTitle(e) {
    return this.http.get(
      `${an.backendUrl}/movies/title/${encodeURIComponent(e)}?folder=${encodeURIComponent(is())}`,
    );
  }
  getMovieByDirector(e) {
    return this.http.get(
      `${an.backendUrl}/movies/director/${encodeURIComponent(e)}?folder=${encodeURIComponent(is())}`,
    );
  }
  getStreamUrl(e) {
    return `${an.backendUrl}/movies/${encodeURIComponent(e)}/stream?folder=${encodeURIComponent(is())}`;
  }
  static ɵfac = function (n) {
    return new (n || t)(M(Ec));
  };
  static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
};
var L0 = (t) => ['/film', t];
function j0(t, e) {
  if (
    (t & 1 &&
      (y(0, 'a', 18),
      ce(1, 'img', 19),
      y(2, 'div', 20)(3, 'h2', 21),
      S(4),
      b(),
      y(5, 'p', 22),
      S(6),
      b()()()),
    t & 2)
  ) {
    let n = e.$implicit,
      r = le();
    (ae('routerLink', Ef(5, L0, n.id)),
      N(),
      ae('src', r.getPosterUrl(n.posterUrl), Kt)('alt', n.title),
      N(3),
      Be(' ', n.title, ' '),
      N(2),
      Be(' ', n.year, ' '));
  }
}
var Yc = class t {
  constructor(e) {
    this.movieService = e;
  }
  movieService;
  movies = U([]);
  sortedMovies = U([]);
  titleDropdownOpen = !1;
  yearDropdownOpen = !1;
  sortField = 'title';
  sortAscending = !0;
  ngOnInit() {
    this.movieService.getMovies().subscribe({
      next: (e) => {
        (this.movies.set(e), this.applySort());
      },
      error: (e) => console.error('Failed to load movies', e),
    });
  }
  getPosterUrl(e) {
    return e || 'assets/no-poster.svg';
  }
  toggleTitleDropdown() {
    this.titleDropdownOpen = !this.titleDropdownOpen;
  }
  closeTitleDropdown() {
    this.titleDropdownOpen = !1;
  }
  sortTitleAscending() {
    ((this.sortField = 'title'),
      (this.sortAscending = !0),
      this.applySort(),
      this.closeTitleDropdown());
  }
  sortTitleDescending() {
    ((this.sortField = 'title'),
      (this.sortAscending = !1),
      this.applySort(),
      this.closeTitleDropdown());
  }
  toggleYearDropdown() {
    this.yearDropdownOpen = !this.yearDropdownOpen;
  }
  closeYearDropdown() {
    this.yearDropdownOpen = !1;
  }
  sortYearAscending() {
    ((this.sortField = 'year'),
      (this.sortAscending = !0),
      this.applySort(),
      this.closeYearDropdown());
  }
  sortYearDescending() {
    ((this.sortField = 'year'),
      (this.sortAscending = !1),
      this.applySort(),
      this.closeYearDropdown());
  }
  applySort() {
    let e = [...this.movies()];
    (e.sort((n, r) => {
      let o = 0;
      if (this.sortField === 'title') {
        let i = (n.title ?? '').toLowerCase(),
          s = (r.title ?? '').toLowerCase();
        o = i < s ? -1 : i > s ? 1 : 0;
      } else {
        let i = Number(n.year ?? 0),
          s = Number(r.year ?? 0);
        o = i - s;
      }
      return this.sortAscending ? o : -o;
    }),
      this.sortedMovies.set(e));
  }
  static ɵfac = function (n) {
    return new (n || t)(j(No));
  };
  static ɵcmp = Ae({
    type: t,
    selectors: [['app-films']],
    decls: 37,
    vars: 10,
    consts: [
      [1, 'm-6', 'text-[#00FF41]', 3, 'click'],
      [1, 'flex', 'gap-2.25'],
      [1, 'mb-6', 'text-3xl', 'font-bold', 2, 'font-family', "'MADE Outer Sans', sans-serif"],
      [1, 'relative', 'flex', 'justify-center', 'text-[20px]'],
      [
        1,
        'flex',
        'h-9',
        'w-25',
        'items-center',
        'justify-center',
        'rounded-l-full',
        'border-2',
        'border-[#00FF41]',
        'bg-black',
        'py-2',
      ],
      [1, 'relative'],
      [
        'type',
        'button',
        1,
        'flex',
        'h-9',
        'w-25',
        'cursor-pointer',
        'items-center',
        'justify-center',
        'gap-1.25',
        'border-2',
        'border-l-0',
        'border-[#00FF41]',
        'bg-black',
        'py-2',
        'hover:bg-[#00FF41]',
        'hover:text-black',
        3,
        'click',
      ],
      [
        'xmlns',
        'http://www.w3.org/2000/svg',
        'fill',
        'none',
        'viewBox',
        '0 0 24 24',
        'stroke-width',
        '1.5',
        'stroke',
        'currentColor',
        1,
        'size-6',
      ],
      ['stroke-linecap', 'round', 'stroke-linejoin', 'round', 'd', 'm19.5 8.25-7.5 7.5-7.5-7.5'],
      [
        1,
        'dropdown-panel',
        'absolute',
        'top-9',
        '-left-0.5',
        'z-20',
        'w-25.5',
        'border-2',
        'border-y-0',
        'border-t-0',
        'border-[#00FF41]',
        'bg-black',
        'transition-all',
        'duration-200',
        'ease-in-out',
      ],
      [
        'type',
        'button',
        1,
        'flex',
        'w-full',
        'cursor-pointer',
        'items-center',
        'border-b-2',
        'border-[#00FF41]',
        'p-2',
        'text-left',
        'hover:bg-[#00FF41]',
        'hover:text-black',
        3,
        'click',
      ],
      [
        'xmlns',
        'http://www.w3.org/2000/svg',
        'fill',
        'none',
        'viewBox',
        '0 0 24 24',
        'stroke-width',
        '1.5',
        'stroke',
        'currentColor',
        1,
        'size-5',
      ],
      [
        'stroke-linecap',
        'round',
        'stroke-linejoin',
        'round',
        'd',
        'M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3',
      ],
      [
        1,
        'dropdown-panel',
        'absolute',
        'top-9',
        '-left-0.5',
        'z-20',
        'w-25.5',
        'border-2',
        'border-y-0',
        'border-[#00FF41]',
        'bg-black',
        'transition-all',
        'duration-200',
        'ease-in-out',
      ],
      [
        'type',
        'button',
        1,
        'flex',
        'w-full',
        'cursor-pointer',
        'items-center',
        'border-b-2',
        'p-2',
        'text-left',
        'hover:bg-[#00FF41]',
        'hover:text-black',
        3,
        'click',
      ],
      [
        1,
        'flex',
        'h-9',
        'w-25',
        'items-center',
        'justify-center',
        'rounded-r-full',
        'border-2',
        'border-l-0',
        'border-[#00FF41]',
        'bg-black',
        'py-2',
      ],
      [1, 'grid', 'grid-cols-2', 'gap-6', 'md:grid-cols-4', 'lg:grid-cols-10'],
      [
        'appScramble',
        '',
        'class',
        'cursor-pointer overflow-hidden rounded-lg border-2 border-transparent bg-white/10 backdrop-blur-2xl transition-colors duration-300 hover:border-[#00FF41]',
        3,
        'routerLink',
        4,
        'ngFor',
        'ngForOf',
      ],
      [
        'appScramble',
        '',
        1,
        'cursor-pointer',
        'overflow-hidden',
        'rounded-lg',
        'border-2',
        'border-transparent',
        'bg-white/10',
        'backdrop-blur-2xl',
        'transition-colors',
        'duration-300',
        'hover:border-[#00FF41]',
        3,
        'routerLink',
      ],
      [1, 'h-auto', 'w-full', 3, 'src', 'alt'],
      [1, 'p-2', 'font-bold'],
      [1, 'scramble-target', 'truncate', 'text-base'],
      [1, 'scramble-target', 'text-sm', 'text-[#008F11]'],
    ],
    template: function (n, r) {
      (n & 1 &&
        (y(0, 'div', 0),
        Y('click', function () {
          return (r.closeTitleDropdown(), r.closeYearDropdown());
        }),
        y(1, 'div', 1)(2, 'h1', 2),
        S(3, ' FILMS '),
        b(),
        y(4, 'div', 3)(5, 'div', 4),
        S(6, ' SORT BY '),
        b(),
        y(7, 'div', 5)(8, 'button', 6),
        Y('click', function (i) {
          return (i.stopPropagation(), r.toggleTitleDropdown());
        }),
        S(9, ' TITLE '),
        Pe(),
        y(10, 'svg', 7),
        ce(11, 'path', 8),
        b()(),
        Le(),
        y(12, 'div', 9)(13, 'button', 10),
        Y('click', function () {
          return r.sortTitleAscending();
        }),
        S(14, ' A '),
        Pe(),
        y(15, 'svg', 11),
        ce(16, 'path', 12),
        b(),
        S(17, ' Z '),
        b(),
        Le(),
        y(18, 'button', 10),
        Y('click', function () {
          return r.sortTitleDescending();
        }),
        S(19, ' Z '),
        Pe(),
        y(20, 'svg', 11),
        ce(21, 'path', 12),
        b(),
        S(22, ' A '),
        b()()(),
        Le(),
        y(23, 'div', 5)(24, 'button', 6),
        Y('click', function (i) {
          return (i.stopPropagation(), r.toggleYearDropdown());
        }),
        S(25, ' YEAR '),
        Pe(),
        y(26, 'svg', 7),
        ce(27, 'path', 8),
        b()(),
        Le(),
        y(28, 'div', 13)(29, 'button', 10),
        Y('click', function () {
          return r.sortYearAscending();
        }),
        S(30, ' OLDEST '),
        b(),
        y(31, 'button', 14),
        Y('click', function () {
          return r.sortYearDescending();
        }),
        S(32, ' NEWEST '),
        b()()(),
        y(33, 'div', 15),
        S(34),
        b()()(),
        y(35, 'div', 16),
        yr(36, j0, 7, 7, 'a', 17),
        b()()),
        n & 2 &&
          (N(12),
          Je('h-0', !r.titleDropdownOpen)('h-[96px]', r.titleDropdownOpen),
          N(16),
          Je('h-0', !r.yearDropdownOpen)('h-[96px]', r.yearDropdownOpen),
          N(6),
          Be(' ', r.movies().length, ' '),
          N(2),
          ae('ngForOf', r.sortedMovies())));
    },
    dependencies: [Nn, cc, Ao, Fn],
    styles: [
      '.dropdown-panel[_ngcontent-%COMP%]{overflow:hidden;transition:height .2s ease-in-out}',
    ],
  });
};
var Qc = class t {
  static ɵfac = function (n) {
    return new (n || t)();
  };
  static ɵcmp = Ae({
    type: t,
    selectors: [['app-series']],
    decls: 3,
    vars: 0,
    consts: [
      [1, 'm-6', 'text-[#00FF41]'],
      [1, 'mb-6', 'text-3xl', 'font-bold', 2, 'font-family', "'MADE Outer Sans', sans-serif"],
    ],
    template: function (n, r) {
      n & 1 && (je(0, 'div', 0)(1, 'h1', 1), S(2, 'SERIES'), Ve()());
    },
    encapsulation: 2,
  });
};
var nt = class extends Error {
    constructor(e, n) {
      let r = new.target.prototype;
      (super(`${e}: Status code '${n}'`), (this.statusCode = n), (this.__proto__ = r));
    }
  },
  Pn = class extends Error {
    constructor(e = 'A timeout occurred.') {
      let n = new.target.prototype;
      (super(e), (this.__proto__ = n));
    }
  },
  be = class extends Error {
    constructor(e = 'An abort occurred.') {
      let n = new.target.prototype;
      (super(e), (this.__proto__ = n));
    }
  },
  Kc = class extends Error {
    constructor(e, n) {
      let r = new.target.prototype;
      (super(e),
        (this.transport = n),
        (this.errorType = 'UnsupportedTransportError'),
        (this.__proto__ = r));
    }
  },
  Jc = class extends Error {
    constructor(e, n) {
      let r = new.target.prototype;
      (super(e),
        (this.transport = n),
        (this.errorType = 'DisabledTransportError'),
        (this.__proto__ = r));
    }
  },
  Xc = class extends Error {
    constructor(e, n) {
      let r = new.target.prototype;
      (super(e),
        (this.transport = n),
        (this.errorType = 'FailedToStartTransportError'),
        (this.__proto__ = r));
    }
  },
  ss = class extends Error {
    constructor(e) {
      let n = new.target.prototype;
      (super(e), (this.errorType = 'FailedToNegotiateWithServerError'), (this.__proto__ = n));
    }
  },
  el = class extends Error {
    constructor(e, n) {
      let r = new.target.prototype;
      (super(e), (this.innerErrors = n), (this.__proto__ = r));
    }
  };
var xo = class {
    constructor(e, n, r) {
      ((this.statusCode = e), (this.statusText = n), (this.content = r));
    }
  },
  Vt = class {
    get(e, n) {
      return this.send(O(m({}, n), { method: 'GET', url: e }));
    }
    post(e, n) {
      return this.send(O(m({}, n), { method: 'POST', url: e }));
    }
    delete(e, n) {
      return this.send(O(m({}, n), { method: 'DELETE', url: e }));
    }
    getCookieString(e) {
      return '';
    }
  };
var p = (function (t) {
  return (
    (t[(t.Trace = 0)] = 'Trace'),
    (t[(t.Debug = 1)] = 'Debug'),
    (t[(t.Information = 2)] = 'Information'),
    (t[(t.Warning = 3)] = 'Warning'),
    (t[(t.Error = 4)] = 'Error'),
    (t[(t.Critical = 5)] = 'Critical'),
    (t[(t.None = 6)] = 'None'),
    t
  );
})(p || {});
var Ut = class {
  constructor() {}
  log(e, n) {}
};
Ut.instance = new Ut();
var aD = '10.0.0';
var K = class {
    static isRequired(e, n) {
      if (e == null) throw new Error(`The '${n}' argument is required.`);
    }
    static isNotEmpty(e, n) {
      if (!e || e.match(/^\s*$/)) throw new Error(`The '${n}' argument should not be empty.`);
    }
    static isIn(e, n, r) {
      if (!(e in n)) throw new Error(`Unknown ${r} value: ${e}.`);
    }
  },
  J = class t {
    static get isBrowser() {
      return !t.isNode && typeof window == 'object' && typeof window.document == 'object';
    }
    static get isWebWorker() {
      return !t.isNode && typeof self == 'object' && 'importScripts' in self;
    }
    static get isReactNative() {
      return !t.isNode && typeof window == 'object' && typeof window.document > 'u';
    }
    static get isNode() {
      return typeof process < 'u' && process.release && process.release.name === 'node';
    }
  };
function Ln(t, e) {
  let n = '';
  return (
    St(t)
      ? ((n = `Binary data of length ${t.byteLength}`), e && (n += `. Content: '${V0(t)}'`))
      : typeof t == 'string' &&
        ((n = `String data of length ${t.length}`), e && (n += `. Content: '${t}'`)),
    n
  );
}
function V0(t) {
  let e = new Uint8Array(t),
    n = '';
  return (
    e.forEach((r) => {
      let o = r < 16 ? '0' : '';
      n += `0x${o}${r.toString(16)} `;
    }),
    n.substring(0, n.length - 1)
  );
}
function St(t) {
  return (
    t &&
    typeof ArrayBuffer < 'u' &&
    (t instanceof ArrayBuffer || (t.constructor && t.constructor.name === 'ArrayBuffer'))
  );
}
async function nl(t, e, n, r, o, i) {
  let s = {},
    [a, c] = Bt();
  ((s[a] = c), t.log(p.Trace, `(${e} transport) sending data. ${Ln(o, i.logMessageContent)}.`));
  let l = St(o) ? 'arraybuffer' : 'text',
    u = await n.post(r, {
      content: o,
      headers: m(m({}, s), i.headers),
      responseType: l,
      timeout: i.timeout,
      withCredentials: i.withCredentials,
    });
  t.log(p.Trace, `(${e} transport) request complete. Response status: ${u.statusCode}.`);
}
function cD(t) {
  return t === void 0
    ? new xr(p.Information)
    : t === null
      ? Ut.instance
      : t.log !== void 0
        ? t
        : new xr(t);
}
var tl = class {
    constructor(e, n) {
      ((this._subject = e), (this._observer = n));
    }
    dispose() {
      let e = this._subject.observers.indexOf(this._observer);
      (e > -1 && this._subject.observers.splice(e, 1),
        this._subject.observers.length === 0 &&
          this._subject.cancelCallback &&
          this._subject.cancelCallback().catch((n) => {}));
    }
  },
  xr = class {
    constructor(e) {
      ((this._minLevel = e), (this.out = console));
    }
    log(e, n) {
      if (e >= this._minLevel) {
        let r = `[${new Date().toISOString()}] ${p[e]}: ${n}`;
        switch (e) {
          case p.Critical:
          case p.Error:
            this.out.error(r);
            break;
          case p.Warning:
            this.out.warn(r);
            break;
          case p.Information:
            this.out.info(r);
            break;
          default:
            this.out.log(r);
            break;
        }
      }
    }
  };
function Bt() {
  let t = 'X-SignalR-User-Agent';
  return (J.isNode && (t = 'User-Agent'), [t, U0(aD, B0(), $0(), H0())]);
}
function U0(t, e, n, r) {
  let o = 'Microsoft SignalR/',
    i = t.split('.');
  return (
    (o += `${i[0]}.${i[1]}`),
    (o += ` (${t}; `),
    e && e !== '' ? (o += `${e}; `) : (o += 'Unknown OS; '),
    (o += `${n}`),
    r ? (o += `; ${r}`) : (o += '; Unknown Runtime Version'),
    (o += ')'),
    o
  );
}
function B0() {
  if (J.isNode)
    switch (process.platform) {
      case 'win32':
        return 'Windows NT';
      case 'darwin':
        return 'macOS';
      case 'linux':
        return 'Linux';
      default:
        return process.platform;
    }
  else return '';
}
function H0() {
  if (J.isNode) return process.versions.node;
}
function $0() {
  return J.isNode ? 'NodeJS' : 'Browser';
}
function rl(t) {
  return t.stack ? t.stack : t.message ? t.message : `${t}`;
}
function lD() {
  if (typeof globalThis < 'u') return globalThis;
  if (typeof self < 'u') return self;
  if (typeof window < 'u') return window;
  if (typeof global < 'u') return global;
  throw new Error('could not find global');
}
var ol = class extends Vt {
  constructor(e) {
    if ((super(), (this._logger = e), typeof fetch > 'u' || J.isNode)) {
      let n = typeof __webpack_require__ == 'function' ? __non_webpack_require__ : Or;
      ((this._jar = new (n('tough-cookie').CookieJar)()),
        typeof fetch > 'u' ? (this._fetchType = n('node-fetch')) : (this._fetchType = fetch),
        (this._fetchType = n('fetch-cookie')(this._fetchType, this._jar)));
    } else this._fetchType = fetch.bind(lD());
    if (typeof AbortController > 'u') {
      let n = typeof __webpack_require__ == 'function' ? __non_webpack_require__ : Or;
      this._abortControllerType = n('abort-controller');
    } else this._abortControllerType = AbortController;
  }
  async send(e) {
    if (e.abortSignal && e.abortSignal.aborted) throw new be();
    if (!e.method) throw new Error('No method defined.');
    if (!e.url) throw new Error('No url defined.');
    let n = new this._abortControllerType(),
      r;
    e.abortSignal &&
      (e.abortSignal.onabort = () => {
        (n.abort(), (r = new be()));
      });
    let o = null;
    if (e.timeout) {
      let c = e.timeout;
      o = setTimeout(() => {
        (n.abort(), this._logger.log(p.Warning, 'Timeout from HTTP request.'), (r = new Pn()));
      }, c);
    }
    (e.content === '' && (e.content = void 0),
      e.content &&
        ((e.headers = e.headers || {}),
        St(e.content)
          ? (e.headers['Content-Type'] = 'application/octet-stream')
          : (e.headers['Content-Type'] = 'text/plain;charset=UTF-8')));
    let i;
    try {
      i = await this._fetchType(e.url, {
        body: e.content,
        cache: 'no-cache',
        credentials: e.withCredentials === !0 ? 'include' : 'same-origin',
        headers: m({ 'X-Requested-With': 'XMLHttpRequest' }, e.headers),
        method: e.method,
        mode: 'cors',
        redirect: 'follow',
        signal: n.signal,
      });
    } catch (c) {
      throw r || (this._logger.log(p.Warning, `Error from HTTP request. ${c}.`), c);
    } finally {
      (o && clearTimeout(o), e.abortSignal && (e.abortSignal.onabort = null));
    }
    if (!i.ok) {
      let c = await uD(i, 'text');
      throw new nt(c || i.statusText, i.status);
    }
    let a = await uD(i, e.responseType);
    return new xo(i.status, i.statusText, a);
  }
  getCookieString(e) {
    let n = '';
    return (J.isNode && this._jar && this._jar.getCookies(e, (r, o) => (n = o.join('; '))), n);
  }
};
function uD(t, e) {
  let n;
  switch (e) {
    case 'arraybuffer':
      n = t.arrayBuffer();
      break;
    case 'text':
      n = t.text();
      break;
    case 'blob':
    case 'document':
    case 'json':
      throw new Error(`${e} is not supported.`);
    default:
      n = t.text();
      break;
  }
  return n;
}
var il = class extends Vt {
  constructor(e) {
    (super(), (this._logger = e));
  }
  send(e) {
    return e.abortSignal && e.abortSignal.aborted
      ? Promise.reject(new be())
      : e.method
        ? e.url
          ? new Promise((n, r) => {
              let o = new XMLHttpRequest();
              (o.open(e.method, e.url, !0),
                (o.withCredentials = e.withCredentials === void 0 ? !0 : e.withCredentials),
                o.setRequestHeader('X-Requested-With', 'XMLHttpRequest'),
                e.content === '' && (e.content = void 0),
                e.content &&
                  (St(e.content)
                    ? o.setRequestHeader('Content-Type', 'application/octet-stream')
                    : o.setRequestHeader('Content-Type', 'text/plain;charset=UTF-8')));
              let i = e.headers;
              (i &&
                Object.keys(i).forEach((s) => {
                  o.setRequestHeader(s, i[s]);
                }),
                e.responseType && (o.responseType = e.responseType),
                e.abortSignal &&
                  (e.abortSignal.onabort = () => {
                    (o.abort(), r(new be()));
                  }),
                e.timeout && (o.timeout = e.timeout),
                (o.onload = () => {
                  (e.abortSignal && (e.abortSignal.onabort = null),
                    o.status >= 200 && o.status < 300
                      ? n(new xo(o.status, o.statusText, o.response || o.responseText))
                      : r(new nt(o.response || o.responseText || o.statusText, o.status)));
                }),
                (o.onerror = () => {
                  (this._logger.log(
                    p.Warning,
                    `Error from HTTP request. ${o.status}: ${o.statusText}.`,
                  ),
                    r(new nt(o.statusText, o.status)));
                }),
                (o.ontimeout = () => {
                  (this._logger.log(p.Warning, 'Timeout from HTTP request.'), r(new Pn()));
                }),
                o.send(e.content));
            })
          : Promise.reject(new Error('No url defined.'))
        : Promise.reject(new Error('No method defined.'));
  }
};
var sl = class extends Vt {
  constructor(e) {
    if ((super(), typeof fetch < 'u' || J.isNode)) this._httpClient = new ol(e);
    else if (typeof XMLHttpRequest < 'u') this._httpClient = new il(e);
    else throw new Error('No usable HttpClient found.');
  }
  send(e) {
    return e.abortSignal && e.abortSignal.aborted
      ? Promise.reject(new be())
      : e.method
        ? e.url
          ? this._httpClient.send(e)
          : Promise.reject(new Error('No url defined.'))
        : Promise.reject(new Error('No method defined.'));
  }
  getCookieString(e) {
    return this._httpClient.getCookieString(e);
  }
};
var rt = class t {
  static write(e) {
    return `${e}${t.RecordSeparator}`;
  }
  static parse(e) {
    if (e[e.length - 1] !== t.RecordSeparator) throw new Error('Message is incomplete.');
    let n = e.split(t.RecordSeparator);
    return (n.pop(), n);
  }
};
rt.RecordSeparatorCode = 30;
rt.RecordSeparator = String.fromCharCode(rt.RecordSeparatorCode);
var al = class {
  writeHandshakeRequest(e) {
    return rt.write(JSON.stringify(e));
  }
  parseHandshakeResponse(e) {
    let n, r;
    if (St(e)) {
      let a = new Uint8Array(e),
        c = a.indexOf(rt.RecordSeparatorCode);
      if (c === -1) throw new Error('Message is incomplete.');
      let l = c + 1;
      ((n = String.fromCharCode.apply(null, Array.prototype.slice.call(a.slice(0, l)))),
        (r = a.byteLength > l ? a.slice(l).buffer : null));
    } else {
      let a = e,
        c = a.indexOf(rt.RecordSeparator);
      if (c === -1) throw new Error('Message is incomplete.');
      let l = c + 1;
      ((n = a.substring(0, l)), (r = a.length > l ? a.substring(l) : null));
    }
    let o = rt.parse(n),
      i = JSON.parse(o[0]);
    if (i.type) throw new Error('Expected a handshake response from the server.');
    return [r, i];
  }
};
var x = (function (t) {
  return (
    (t[(t.Invocation = 1)] = 'Invocation'),
    (t[(t.StreamItem = 2)] = 'StreamItem'),
    (t[(t.Completion = 3)] = 'Completion'),
    (t[(t.StreamInvocation = 4)] = 'StreamInvocation'),
    (t[(t.CancelInvocation = 5)] = 'CancelInvocation'),
    (t[(t.Ping = 6)] = 'Ping'),
    (t[(t.Close = 7)] = 'Close'),
    (t[(t.Ack = 8)] = 'Ack'),
    (t[(t.Sequence = 9)] = 'Sequence'),
    t
  );
})(x || {});
var cl = class {
  constructor() {
    this.observers = [];
  }
  next(e) {
    for (let n of this.observers) n.next(e);
  }
  error(e) {
    for (let n of this.observers) n.error && n.error(e);
  }
  complete() {
    for (let e of this.observers) e.complete && e.complete();
  }
  subscribe(e) {
    return (this.observers.push(e), new tl(this, e));
  }
};
var ll = class {
    constructor(e, n, r) {
      ((this._bufferSize = 1e5),
        (this._messages = []),
        (this._totalMessageCount = 0),
        (this._waitForSequenceMessage = !1),
        (this._nextReceivingSequenceId = 1),
        (this._latestReceivedSequenceId = 0),
        (this._bufferedByteCount = 0),
        (this._reconnectInProgress = !1),
        (this._protocol = e),
        (this._connection = n),
        (this._bufferSize = r));
    }
    async _send(e) {
      let n = this._protocol.writeMessage(e),
        r = Promise.resolve();
      if (this._isInvocationMessage(e)) {
        this._totalMessageCount++;
        let o = () => {},
          i = () => {};
        (St(n) ? (this._bufferedByteCount += n.byteLength) : (this._bufferedByteCount += n.length),
          this._bufferedByteCount >= this._bufferSize &&
            (r = new Promise((s, a) => {
              ((o = s), (i = a));
            })),
          this._messages.push(new Eh(n, this._totalMessageCount, o, i)));
      }
      try {
        this._reconnectInProgress || (await this._connection.send(n));
      } catch {
        this._disconnected();
      }
      await r;
    }
    _ack(e) {
      let n = -1;
      for (let r = 0; r < this._messages.length; r++) {
        let o = this._messages[r];
        if (o._id <= e.sequenceId)
          ((n = r),
            St(o._message)
              ? (this._bufferedByteCount -= o._message.byteLength)
              : (this._bufferedByteCount -= o._message.length),
            o._resolver());
        else if (this._bufferedByteCount < this._bufferSize) o._resolver();
        else break;
      }
      n !== -1 && (this._messages = this._messages.slice(n + 1));
    }
    _shouldProcessMessage(e) {
      if (this._waitForSequenceMessage)
        return e.type !== x.Sequence ? !1 : ((this._waitForSequenceMessage = !1), !0);
      if (!this._isInvocationMessage(e)) return !0;
      let n = this._nextReceivingSequenceId;
      return (
        this._nextReceivingSequenceId++,
        n <= this._latestReceivedSequenceId
          ? (n === this._latestReceivedSequenceId && this._ackTimer(), !1)
          : ((this._latestReceivedSequenceId = n), this._ackTimer(), !0)
      );
    }
    _resetSequence(e) {
      if (e.sequenceId > this._nextReceivingSequenceId) {
        this._connection.stop(
          new Error("Sequence ID greater than amount of messages we've received."),
        );
        return;
      }
      this._nextReceivingSequenceId = e.sequenceId;
    }
    _disconnected() {
      ((this._reconnectInProgress = !0), (this._waitForSequenceMessage = !0));
    }
    async _resend() {
      let e = this._messages.length !== 0 ? this._messages[0]._id : this._totalMessageCount + 1;
      await this._connection.send(this._protocol.writeMessage({ type: x.Sequence, sequenceId: e }));
      let n = this._messages;
      for (let r of n) await this._connection.send(r._message);
      this._reconnectInProgress = !1;
    }
    _dispose(e) {
      e ?? (e = new Error('Unable to reconnect to server.'));
      for (let n of this._messages) n._rejector(e);
    }
    _isInvocationMessage(e) {
      switch (e.type) {
        case x.Invocation:
        case x.StreamItem:
        case x.Completion:
        case x.StreamInvocation:
        case x.CancelInvocation:
          return !0;
        case x.Close:
        case x.Sequence:
        case x.Ping:
        case x.Ack:
          return !1;
      }
    }
    _ackTimer() {
      this._ackTimerHandle === void 0 &&
        (this._ackTimerHandle = setTimeout(async () => {
          try {
            this._reconnectInProgress ||
              (await this._connection.send(
                this._protocol.writeMessage({
                  type: x.Ack,
                  sequenceId: this._latestReceivedSequenceId,
                }),
              ));
          } catch {}
          (clearTimeout(this._ackTimerHandle), (this._ackTimerHandle = void 0));
        }, 1e3));
    }
  },
  Eh = class {
    constructor(e, n, r, o) {
      ((this._message = e), (this._id = n), (this._resolver = r), (this._rejector = o));
    }
  };
var z0 = 30 * 1e3,
  G0 = 15 * 1e3,
  W0 = 1e5,
  te = (function (t) {
    return (
      (t.Disconnected = 'Disconnected'),
      (t.Connecting = 'Connecting'),
      (t.Connected = 'Connected'),
      (t.Disconnecting = 'Disconnecting'),
      (t.Reconnecting = 'Reconnecting'),
      t
    );
  })(te || {}),
  ul = class t {
    static create(e, n, r, o, i, s, a) {
      return new t(e, n, r, o, i, s, a);
    }
    constructor(e, n, r, o, i, s, a) {
      ((this._nextKeepAlive = 0),
        (this._freezeEventListener = () => {
          this._logger.log(
            p.Warning,
            'The page is being frozen, this will likely lead to the connection being closed and messages being lost. For more information see the docs at https://learn.microsoft.com/aspnet/core/signalr/javascript-client#bsleep',
          );
        }),
        K.isRequired(e, 'connection'),
        K.isRequired(n, 'logger'),
        K.isRequired(r, 'protocol'),
        (this.serverTimeoutInMilliseconds = i ?? z0),
        (this.keepAliveIntervalInMilliseconds = s ?? G0),
        (this._statefulReconnectBufferSize = a ?? W0),
        (this._logger = n),
        (this._protocol = r),
        (this.connection = e),
        (this._reconnectPolicy = o),
        (this._handshakeProtocol = new al()),
        (this.connection.onreceive = (c) => this._processIncomingData(c)),
        (this.connection.onclose = (c) => this._connectionClosed(c)),
        (this._callbacks = {}),
        (this._methods = {}),
        (this._closedCallbacks = []),
        (this._reconnectingCallbacks = []),
        (this._reconnectedCallbacks = []),
        (this._invocationId = 0),
        (this._receivedHandshakeResponse = !1),
        (this._connectionState = te.Disconnected),
        (this._connectionStarted = !1),
        (this._cachedPingMessage = this._protocol.writeMessage({ type: x.Ping })));
    }
    get state() {
      return this._connectionState;
    }
    get connectionId() {
      return (this.connection && this.connection.connectionId) || null;
    }
    get baseUrl() {
      return this.connection.baseUrl || '';
    }
    set baseUrl(e) {
      if (this._connectionState !== te.Disconnected && this._connectionState !== te.Reconnecting)
        throw new Error(
          'The HubConnection must be in the Disconnected or Reconnecting state to change the url.',
        );
      if (!e) throw new Error('The HubConnection url must be a valid url.');
      this.connection.baseUrl = e;
    }
    start() {
      return ((this._startPromise = this._startWithStateTransitions()), this._startPromise);
    }
    async _startWithStateTransitions() {
      if (this._connectionState !== te.Disconnected)
        return Promise.reject(
          new Error("Cannot start a HubConnection that is not in the 'Disconnected' state."),
        );
      ((this._connectionState = te.Connecting),
        this._logger.log(p.Debug, 'Starting HubConnection.'));
      try {
        (await this._startInternal(),
          J.isBrowser && window.document.addEventListener('freeze', this._freezeEventListener),
          (this._connectionState = te.Connected),
          (this._connectionStarted = !0),
          this._logger.log(p.Debug, 'HubConnection connected successfully.'));
      } catch (e) {
        return (
          (this._connectionState = te.Disconnected),
          this._logger.log(
            p.Debug,
            `HubConnection failed to start successfully because of error '${e}'.`,
          ),
          Promise.reject(e)
        );
      }
    }
    async _startInternal() {
      ((this._stopDuringStartError = void 0), (this._receivedHandshakeResponse = !1));
      let e = new Promise((n, r) => {
        ((this._handshakeResolver = n), (this._handshakeRejecter = r));
      });
      await this.connection.start(this._protocol.transferFormat);
      try {
        let n = this._protocol.version;
        this.connection.features.reconnect || (n = 1);
        let r = { protocol: this._protocol.name, version: n };
        if (
          (this._logger.log(p.Debug, 'Sending handshake request.'),
          await this._sendMessage(this._handshakeProtocol.writeHandshakeRequest(r)),
          this._logger.log(p.Information, `Using HubProtocol '${this._protocol.name}'.`),
          this._cleanupTimeout(),
          this._resetTimeoutPeriod(),
          this._resetKeepAliveInterval(),
          await e,
          this._stopDuringStartError)
        )
          throw this._stopDuringStartError;
        (this.connection.features.reconnect &&
          ((this._messageBuffer = new ll(
            this._protocol,
            this.connection,
            this._statefulReconnectBufferSize,
          )),
          (this.connection.features.disconnected = this._messageBuffer._disconnected.bind(
            this._messageBuffer,
          )),
          (this.connection.features.resend = () => {
            if (this._messageBuffer) return this._messageBuffer._resend();
          })),
          this.connection.features.inherentKeepAlive ||
            (await this._sendMessage(this._cachedPingMessage)));
      } catch (n) {
        throw (
          this._logger.log(
            p.Debug,
            `Hub handshake failed with error '${n}' during start(). Stopping HubConnection.`,
          ),
          this._cleanupTimeout(),
          this._cleanupPingTimer(),
          await this.connection.stop(n),
          n
        );
      }
    }
    async stop() {
      let e = this._startPromise;
      ((this.connection.features.reconnect = !1),
        (this._stopPromise = this._stopInternal()),
        await this._stopPromise);
      try {
        await e;
      } catch {}
    }
    _stopInternal(e) {
      if (this._connectionState === te.Disconnected)
        return (
          this._logger.log(
            p.Debug,
            `Call to HubConnection.stop(${e}) ignored because it is already in the disconnected state.`,
          ),
          Promise.resolve()
        );
      if (this._connectionState === te.Disconnecting)
        return (
          this._logger.log(
            p.Debug,
            `Call to HttpConnection.stop(${e}) ignored because the connection is already in the disconnecting state.`,
          ),
          this._stopPromise
        );
      let n = this._connectionState;
      return (
        (this._connectionState = te.Disconnecting),
        this._logger.log(p.Debug, 'Stopping HubConnection.'),
        this._reconnectDelayHandle
          ? (this._logger.log(
              p.Debug,
              'Connection stopped during reconnect delay. Done reconnecting.',
            ),
            clearTimeout(this._reconnectDelayHandle),
            (this._reconnectDelayHandle = void 0),
            this._completeClose(),
            Promise.resolve())
          : (n === te.Connected && this._sendCloseMessage(),
            this._cleanupTimeout(),
            this._cleanupPingTimer(),
            (this._stopDuringStartError =
              e || new be('The connection was stopped before the hub handshake could complete.')),
            this.connection.stop(e))
      );
    }
    async _sendCloseMessage() {
      try {
        await this._sendWithProtocol(this._createCloseMessage());
      } catch {}
    }
    stream(e, ...n) {
      let [r, o] = this._replaceStreamingParams(n),
        i = this._createStreamInvocation(e, n, o),
        s,
        a = new cl();
      return (
        (a.cancelCallback = () => {
          let c = this._createCancelInvocation(i.invocationId);
          return (delete this._callbacks[i.invocationId], s.then(() => this._sendWithProtocol(c)));
        }),
        (this._callbacks[i.invocationId] = (c, l) => {
          if (l) {
            a.error(l);
            return;
          } else
            c &&
              (c.type === x.Completion
                ? c.error
                  ? a.error(new Error(c.error))
                  : a.complete()
                : a.next(c.item));
        }),
        (s = this._sendWithProtocol(i).catch((c) => {
          (a.error(c), delete this._callbacks[i.invocationId]);
        })),
        this._launchStreams(r, s),
        a
      );
    }
    _sendMessage(e) {
      return (this._resetKeepAliveInterval(), this.connection.send(e));
    }
    _sendWithProtocol(e) {
      return this._messageBuffer
        ? this._messageBuffer._send(e)
        : this._sendMessage(this._protocol.writeMessage(e));
    }
    send(e, ...n) {
      let [r, o] = this._replaceStreamingParams(n),
        i = this._sendWithProtocol(this._createInvocation(e, n, !0, o));
      return (this._launchStreams(r, i), i);
    }
    invoke(e, ...n) {
      let [r, o] = this._replaceStreamingParams(n),
        i = this._createInvocation(e, n, !1, o);
      return new Promise((a, c) => {
        this._callbacks[i.invocationId] = (u, d) => {
          if (d) {
            c(d);
            return;
          } else
            u &&
              (u.type === x.Completion
                ? u.error
                  ? c(new Error(u.error))
                  : a(u.result)
                : c(new Error(`Unexpected message type: ${u.type}`)));
        };
        let l = this._sendWithProtocol(i).catch((u) => {
          (c(u), delete this._callbacks[i.invocationId]);
        });
        this._launchStreams(r, l);
      });
    }
    on(e, n) {
      !e ||
        !n ||
        ((e = e.toLowerCase()),
        this._methods[e] || (this._methods[e] = []),
        this._methods[e].indexOf(n) === -1 && this._methods[e].push(n));
    }
    off(e, n) {
      if (!e) return;
      e = e.toLowerCase();
      let r = this._methods[e];
      if (r)
        if (n) {
          let o = r.indexOf(n);
          o !== -1 && (r.splice(o, 1), r.length === 0 && delete this._methods[e]);
        } else delete this._methods[e];
    }
    onclose(e) {
      e && this._closedCallbacks.push(e);
    }
    onreconnecting(e) {
      e && this._reconnectingCallbacks.push(e);
    }
    onreconnected(e) {
      e && this._reconnectedCallbacks.push(e);
    }
    _processIncomingData(e) {
      if (
        (this._cleanupTimeout(),
        this._receivedHandshakeResponse ||
          ((e = this._processHandshakeResponse(e)), (this._receivedHandshakeResponse = !0)),
        e)
      ) {
        let n = this._protocol.parseMessages(e, this._logger);
        for (let r of n)
          if (!(this._messageBuffer && !this._messageBuffer._shouldProcessMessage(r)))
            switch (r.type) {
              case x.Invocation:
                this._invokeClientMethod(r).catch((o) => {
                  this._logger.log(p.Error, `Invoke client method threw error: ${rl(o)}`);
                });
                break;
              case x.StreamItem:
              case x.Completion: {
                let o = this._callbacks[r.invocationId];
                if (o) {
                  r.type === x.Completion && delete this._callbacks[r.invocationId];
                  try {
                    o(r);
                  } catch (i) {
                    this._logger.log(p.Error, `Stream callback threw error: ${rl(i)}`);
                  }
                }
                break;
              }
              case x.Ping:
                break;
              case x.Close: {
                this._logger.log(p.Information, 'Close message received from server.');
                let o = r.error
                  ? new Error('Server returned an error on close: ' + r.error)
                  : void 0;
                r.allowReconnect === !0
                  ? this.connection.stop(o)
                  : (this._stopPromise = this._stopInternal(o));
                break;
              }
              case x.Ack:
                this._messageBuffer && this._messageBuffer._ack(r);
                break;
              case x.Sequence:
                this._messageBuffer && this._messageBuffer._resetSequence(r);
                break;
              default:
                this._logger.log(p.Warning, `Invalid message type: ${r.type}.`);
                break;
            }
      }
      this._resetTimeoutPeriod();
    }
    _processHandshakeResponse(e) {
      let n, r;
      try {
        [r, n] = this._handshakeProtocol.parseHandshakeResponse(e);
      } catch (o) {
        let i = 'Error parsing handshake response: ' + o;
        this._logger.log(p.Error, i);
        let s = new Error(i);
        throw (this._handshakeRejecter(s), s);
      }
      if (n.error) {
        let o = 'Server returned handshake error: ' + n.error;
        this._logger.log(p.Error, o);
        let i = new Error(o);
        throw (this._handshakeRejecter(i), i);
      } else this._logger.log(p.Debug, 'Server handshake complete.');
      return (this._handshakeResolver(), r);
    }
    _resetKeepAliveInterval() {
      this.connection.features.inherentKeepAlive ||
        ((this._nextKeepAlive = new Date().getTime() + this.keepAliveIntervalInMilliseconds),
        this._cleanupPingTimer());
    }
    _resetTimeoutPeriod() {
      if (!this.connection.features || !this.connection.features.inherentKeepAlive) {
        this._timeoutHandle = setTimeout(
          () => this.serverTimeout(),
          this.serverTimeoutInMilliseconds,
        );
        let e = this._nextKeepAlive - new Date().getTime();
        if (e < 0) {
          this._connectionState === te.Connected && this._trySendPingMessage();
          return;
        }
        this._pingServerHandle === void 0 &&
          (e < 0 && (e = 0),
          (this._pingServerHandle = setTimeout(async () => {
            this._connectionState === te.Connected && (await this._trySendPingMessage());
          }, e)));
      }
    }
    serverTimeout() {
      this.connection.stop(
        new Error('Server timeout elapsed without receiving a message from the server.'),
      );
    }
    async _invokeClientMethod(e) {
      let n = e.target.toLowerCase(),
        r = this._methods[n];
      if (!r) {
        (this._logger.log(p.Warning, `No client method with the name '${n}' found.`),
          e.invocationId &&
            (this._logger.log(
              p.Warning,
              `No result given for '${n}' method and invocation ID '${e.invocationId}'.`,
            ),
            await this._sendWithProtocol(
              this._createCompletionMessage(
                e.invocationId,
                "Client didn't provide a result.",
                null,
              ),
            )));
        return;
      }
      let o = r.slice(),
        i = !!e.invocationId,
        s,
        a,
        c;
      for (let l of o)
        try {
          let u = s;
          ((s = await l.apply(this, e.arguments)),
            i &&
              s &&
              u &&
              (this._logger.log(
                p.Error,
                `Multiple results provided for '${n}'. Sending error to server.`,
              ),
              (c = this._createCompletionMessage(
                e.invocationId,
                'Client provided multiple results.',
                null,
              ))),
            (a = void 0));
        } catch (u) {
          ((a = u),
            this._logger.log(p.Error, `A callback for the method '${n}' threw error '${u}'.`));
        }
      c
        ? await this._sendWithProtocol(c)
        : i
          ? (a
              ? (c = this._createCompletionMessage(e.invocationId, `${a}`, null))
              : s !== void 0
                ? (c = this._createCompletionMessage(e.invocationId, null, s))
                : (this._logger.log(
                    p.Warning,
                    `No result given for '${n}' method and invocation ID '${e.invocationId}'.`,
                  ),
                  (c = this._createCompletionMessage(
                    e.invocationId,
                    "Client didn't provide a result.",
                    null,
                  ))),
            await this._sendWithProtocol(c))
          : s &&
            this._logger.log(
              p.Error,
              `Result given for '${n}' method but server is not expecting a result.`,
            );
    }
    _connectionClosed(e) {
      (this._logger.log(
        p.Debug,
        `HubConnection.connectionClosed(${e}) called while in state ${this._connectionState}.`,
      ),
        (this._stopDuringStartError =
          this._stopDuringStartError ||
          e ||
          new be('The underlying connection was closed before the hub handshake could complete.')),
        this._handshakeResolver && this._handshakeResolver(),
        this._cancelCallbacksWithError(
          e || new Error('Invocation canceled due to the underlying connection being closed.'),
        ),
        this._cleanupTimeout(),
        this._cleanupPingTimer(),
        this._connectionState === te.Disconnecting
          ? this._completeClose(e)
          : this._connectionState === te.Connected && this._reconnectPolicy
            ? this._reconnect(e)
            : this._connectionState === te.Connected && this._completeClose(e));
    }
    _completeClose(e) {
      if (this._connectionStarted) {
        ((this._connectionState = te.Disconnected),
          (this._connectionStarted = !1),
          this._messageBuffer &&
            (this._messageBuffer._dispose(e ?? new Error('Connection closed.')),
            (this._messageBuffer = void 0)),
          J.isBrowser && window.document.removeEventListener('freeze', this._freezeEventListener));
        try {
          this._closedCallbacks.forEach((n) => n.apply(this, [e]));
        } catch (n) {
          this._logger.log(
            p.Error,
            `An onclose callback called with error '${e}' threw error '${n}'.`,
          );
        }
      }
    }
    async _reconnect(e) {
      let n = Date.now(),
        r = 0,
        o = e !== void 0 ? e : new Error('Attempting to reconnect due to a unknown error.'),
        i = this._getNextRetryDelay(r, 0, o);
      if (i === null) {
        (this._logger.log(
          p.Debug,
          'Connection not reconnecting because the IRetryPolicy returned null on the first reconnect attempt.',
        ),
          this._completeClose(e));
        return;
      }
      if (
        ((this._connectionState = te.Reconnecting),
        e
          ? this._logger.log(p.Information, `Connection reconnecting because of error '${e}'.`)
          : this._logger.log(p.Information, 'Connection reconnecting.'),
        this._reconnectingCallbacks.length !== 0)
      ) {
        try {
          this._reconnectingCallbacks.forEach((s) => s.apply(this, [e]));
        } catch (s) {
          this._logger.log(
            p.Error,
            `An onreconnecting callback called with error '${e}' threw error '${s}'.`,
          );
        }
        if (this._connectionState !== te.Reconnecting) {
          this._logger.log(
            p.Debug,
            'Connection left the reconnecting state in onreconnecting callback. Done reconnecting.',
          );
          return;
        }
      }
      for (; i !== null;) {
        if (
          (this._logger.log(
            p.Information,
            `Reconnect attempt number ${r + 1} will start in ${i} ms.`,
          ),
          await new Promise((s) => {
            this._reconnectDelayHandle = setTimeout(s, i);
          }),
          (this._reconnectDelayHandle = void 0),
          this._connectionState !== te.Reconnecting)
        ) {
          this._logger.log(
            p.Debug,
            'Connection left the reconnecting state during reconnect delay. Done reconnecting.',
          );
          return;
        }
        try {
          if (
            (await this._startInternal(),
            (this._connectionState = te.Connected),
            this._logger.log(p.Information, 'HubConnection reconnected successfully.'),
            this._reconnectedCallbacks.length !== 0)
          )
            try {
              this._reconnectedCallbacks.forEach((s) =>
                s.apply(this, [this.connection.connectionId]),
              );
            } catch (s) {
              this._logger.log(
                p.Error,
                `An onreconnected callback called with connectionId '${this.connection.connectionId}; threw error '${s}'.`,
              );
            }
          return;
        } catch (s) {
          if (
            (this._logger.log(p.Information, `Reconnect attempt failed because of error '${s}'.`),
            this._connectionState !== te.Reconnecting)
          ) {
            (this._logger.log(
              p.Debug,
              `Connection moved to the '${this._connectionState}' from the reconnecting state during reconnect attempt. Done reconnecting.`,
            ),
              this._connectionState === te.Disconnecting && this._completeClose());
            return;
          }
          (r++,
            (o = s instanceof Error ? s : new Error(s.toString())),
            (i = this._getNextRetryDelay(r, Date.now() - n, o)));
        }
      }
      (this._logger.log(
        p.Information,
        `Reconnect retries have been exhausted after ${Date.now() - n} ms and ${r} failed attempts. Connection disconnecting.`,
      ),
        this._completeClose());
    }
    _getNextRetryDelay(e, n, r) {
      try {
        return this._reconnectPolicy.nextRetryDelayInMilliseconds({
          elapsedMilliseconds: n,
          previousRetryCount: e,
          retryReason: r,
        });
      } catch (o) {
        return (
          this._logger.log(
            p.Error,
            `IRetryPolicy.nextRetryDelayInMilliseconds(${e}, ${n}) threw error '${o}'.`,
          ),
          null
        );
      }
    }
    _cancelCallbacksWithError(e) {
      let n = this._callbacks;
      ((this._callbacks = {}),
        Object.keys(n).forEach((r) => {
          let o = n[r];
          try {
            o(null, e);
          } catch (i) {
            this._logger.log(
              p.Error,
              `Stream 'error' callback called with '${e}' threw error: ${rl(i)}`,
            );
          }
        }));
    }
    _cleanupPingTimer() {
      this._pingServerHandle &&
        (clearTimeout(this._pingServerHandle), (this._pingServerHandle = void 0));
    }
    _cleanupTimeout() {
      this._timeoutHandle && clearTimeout(this._timeoutHandle);
    }
    _createInvocation(e, n, r, o) {
      if (r)
        return o.length !== 0
          ? { target: e, arguments: n, streamIds: o, type: x.Invocation }
          : { target: e, arguments: n, type: x.Invocation };
      {
        let i = this._invocationId;
        return (
          this._invocationId++,
          o.length !== 0
            ? {
                target: e,
                arguments: n,
                invocationId: i.toString(),
                streamIds: o,
                type: x.Invocation,
              }
            : { target: e, arguments: n, invocationId: i.toString(), type: x.Invocation }
        );
      }
    }
    _launchStreams(e, n) {
      if (e.length !== 0) {
        n || (n = Promise.resolve());
        for (let r in e)
          e[r].subscribe({
            complete: () => {
              n = n.then(() => this._sendWithProtocol(this._createCompletionMessage(r)));
            },
            error: (o) => {
              let i;
              (o instanceof Error
                ? (i = o.message)
                : o && o.toString
                  ? (i = o.toString())
                  : (i = 'Unknown error'),
                (n = n.then(() => this._sendWithProtocol(this._createCompletionMessage(r, i)))));
            },
            next: (o) => {
              n = n.then(() => this._sendWithProtocol(this._createStreamItemMessage(r, o)));
            },
          });
      }
    }
    _replaceStreamingParams(e) {
      let n = [],
        r = [];
      for (let o = 0; o < e.length; o++) {
        let i = e[o];
        if (this._isObservable(i)) {
          let s = this._invocationId;
          (this._invocationId++, (n[s] = i), r.push(s.toString()), e.splice(o, 1));
        }
      }
      return [n, r];
    }
    _isObservable(e) {
      return e && e.subscribe && typeof e.subscribe == 'function';
    }
    _createStreamInvocation(e, n, r) {
      let o = this._invocationId;
      return (
        this._invocationId++,
        r.length !== 0
          ? {
              target: e,
              arguments: n,
              invocationId: o.toString(),
              streamIds: r,
              type: x.StreamInvocation,
            }
          : { target: e, arguments: n, invocationId: o.toString(), type: x.StreamInvocation }
      );
    }
    _createCancelInvocation(e) {
      return { invocationId: e, type: x.CancelInvocation };
    }
    _createStreamItemMessage(e, n) {
      return { invocationId: e, item: n, type: x.StreamItem };
    }
    _createCompletionMessage(e, n, r) {
      return n
        ? { error: n, invocationId: e, type: x.Completion }
        : { invocationId: e, result: r, type: x.Completion };
    }
    _createCloseMessage() {
      return { type: x.Close };
    }
    async _trySendPingMessage() {
      try {
        await this._sendMessage(this._cachedPingMessage);
      } catch {
        this._cleanupPingTimer();
      }
    }
  };
var q0 = [0, 2e3, 1e4, 3e4, null],
  as = class {
    constructor(e) {
      this._retryDelays = e !== void 0 ? [...e, null] : q0;
    }
    nextRetryDelayInMilliseconds(e) {
      return this._retryDelays[e.previousRetryCount];
    }
  };
var Rr = (() => {
  class t {}
  return ((t.Authorization = 'Authorization'), (t.Cookie = 'Cookie'), t);
})();
var dl = class extends Vt {
  constructor(e, n) {
    (super(), (this._innerClient = e), (this._accessTokenFactory = n));
  }
  async send(e) {
    let n = !0;
    (this._accessTokenFactory &&
      (!this._accessToken || (e.url && e.url.indexOf('/negotiate?') > 0)) &&
      ((n = !1), (this._accessToken = await this._accessTokenFactory())),
      this._setAuthorizationHeader(e));
    let r = await this._innerClient.send(e);
    return n && r.statusCode === 401 && this._accessTokenFactory
      ? ((this._accessToken = await this._accessTokenFactory()),
        this._setAuthorizationHeader(e),
        await this._innerClient.send(e))
      : r;
  }
  _setAuthorizationHeader(e) {
    (e.headers || (e.headers = {}),
      this._accessToken
        ? (e.headers[Rr.Authorization] = `Bearer ${this._accessToken}`)
        : this._accessTokenFactory &&
          e.headers[Rr.Authorization] &&
          delete e.headers[Rr.Authorization]);
  }
  getCookieString(e) {
    return this._innerClient.getCookieString(e);
  }
};
var ye = (function (t) {
    return (
      (t[(t.None = 0)] = 'None'),
      (t[(t.WebSockets = 1)] = 'WebSockets'),
      (t[(t.ServerSentEvents = 2)] = 'ServerSentEvents'),
      (t[(t.LongPolling = 4)] = 'LongPolling'),
      t
    );
  })(ye || {}),
  me = (function (t) {
    return ((t[(t.Text = 1)] = 'Text'), (t[(t.Binary = 2)] = 'Binary'), t);
  })(me || {});
var fl = class {
  constructor() {
    ((this._isAborted = !1), (this.onabort = null));
  }
  abort() {
    this._isAborted || ((this._isAborted = !0), this.onabort && this.onabort());
  }
  get signal() {
    return this;
  }
  get aborted() {
    return this._isAborted;
  }
};
var cs = class {
  get pollAborted() {
    return this._pollAbort.aborted;
  }
  constructor(e, n, r) {
    ((this._httpClient = e),
      (this._logger = n),
      (this._pollAbort = new fl()),
      (this._options = r),
      (this._running = !1),
      (this.onreceive = null),
      (this.onclose = null));
  }
  async connect(e, n) {
    if (
      (K.isRequired(e, 'url'),
      K.isRequired(n, 'transferFormat'),
      K.isIn(n, me, 'transferFormat'),
      (this._url = e),
      this._logger.log(p.Trace, '(LongPolling transport) Connecting.'),
      n === me.Binary &&
        typeof XMLHttpRequest < 'u' &&
        typeof new XMLHttpRequest().responseType != 'string')
    )
      throw new Error(
        'Binary protocols over XmlHttpRequest not implementing advanced features are not supported.',
      );
    let [r, o] = Bt(),
      i = m({ [r]: o }, this._options.headers),
      s = {
        abortSignal: this._pollAbort.signal,
        headers: i,
        timeout: 1e5,
        withCredentials: this._options.withCredentials,
      };
    n === me.Binary && (s.responseType = 'arraybuffer');
    let a = `${e}&_=${Date.now()}`;
    this._logger.log(p.Trace, `(LongPolling transport) polling: ${a}.`);
    let c = await this._httpClient.get(a, s);
    (c.statusCode !== 200
      ? (this._logger.log(
          p.Error,
          `(LongPolling transport) Unexpected response code: ${c.statusCode}.`,
        ),
        (this._closeError = new nt(c.statusText || '', c.statusCode)),
        (this._running = !1))
      : (this._running = !0),
      (this._receiving = this._poll(this._url, s)));
  }
  async _poll(e, n) {
    try {
      for (; this._running;)
        try {
          let r = `${e}&_=${Date.now()}`;
          this._logger.log(p.Trace, `(LongPolling transport) polling: ${r}.`);
          let o = await this._httpClient.get(r, n);
          o.statusCode === 204
            ? (this._logger.log(
                p.Information,
                '(LongPolling transport) Poll terminated by server.',
              ),
              (this._running = !1))
            : o.statusCode !== 200
              ? (this._logger.log(
                  p.Error,
                  `(LongPolling transport) Unexpected response code: ${o.statusCode}.`,
                ),
                (this._closeError = new nt(o.statusText || '', o.statusCode)),
                (this._running = !1))
              : o.content
                ? (this._logger.log(
                    p.Trace,
                    `(LongPolling transport) data received. ${Ln(o.content, this._options.logMessageContent)}.`,
                  ),
                  this.onreceive && this.onreceive(o.content))
                : this._logger.log(p.Trace, '(LongPolling transport) Poll timed out, reissuing.');
        } catch (r) {
          this._running
            ? r instanceof Pn
              ? this._logger.log(p.Trace, '(LongPolling transport) Poll timed out, reissuing.')
              : ((this._closeError = r), (this._running = !1))
            : this._logger.log(
                p.Trace,
                `(LongPolling transport) Poll errored after shutdown: ${r.message}`,
              );
        }
    } finally {
      (this._logger.log(p.Trace, '(LongPolling transport) Polling complete.'),
        this.pollAborted || this._raiseOnClose());
    }
  }
  async send(e) {
    return this._running
      ? nl(this._logger, 'LongPolling', this._httpClient, this._url, e, this._options)
      : Promise.reject(new Error('Cannot send until the transport is connected'));
  }
  async stop() {
    (this._logger.log(p.Trace, '(LongPolling transport) Stopping polling.'),
      (this._running = !1),
      this._pollAbort.abort());
    try {
      (await this._receiving,
        this._logger.log(
          p.Trace,
          `(LongPolling transport) sending DELETE request to ${this._url}.`,
        ));
      let e = {},
        [n, r] = Bt();
      e[n] = r;
      let o = {
          headers: m(m({}, e), this._options.headers),
          timeout: this._options.timeout,
          withCredentials: this._options.withCredentials,
        },
        i;
      try {
        await this._httpClient.delete(this._url, o);
      } catch (s) {
        i = s;
      }
      i
        ? i instanceof nt &&
          (i.statusCode === 404
            ? this._logger.log(
                p.Trace,
                '(LongPolling transport) A 404 response was returned from sending a DELETE request.',
              )
            : this._logger.log(
                p.Trace,
                `(LongPolling transport) Error sending a DELETE request: ${i}`,
              ))
        : this._logger.log(p.Trace, '(LongPolling transport) DELETE request accepted.');
    } finally {
      (this._logger.log(p.Trace, '(LongPolling transport) Stop finished.'), this._raiseOnClose());
    }
  }
  _raiseOnClose() {
    if (this.onclose) {
      let e = '(LongPolling transport) Firing onclose event.';
      (this._closeError && (e += ' Error: ' + this._closeError),
        this._logger.log(p.Trace, e),
        this.onclose(this._closeError));
    }
  }
};
var hl = class {
  constructor(e, n, r, o) {
    ((this._httpClient = e),
      (this._accessToken = n),
      (this._logger = r),
      (this._options = o),
      (this.onreceive = null),
      (this.onclose = null));
  }
  async connect(e, n) {
    return (
      K.isRequired(e, 'url'),
      K.isRequired(n, 'transferFormat'),
      K.isIn(n, me, 'transferFormat'),
      this._logger.log(p.Trace, '(SSE transport) Connecting.'),
      (this._url = e),
      this._accessToken &&
        (e +=
          (e.indexOf('?') < 0 ? '?' : '&') +
          `access_token=${encodeURIComponent(this._accessToken)}`),
      new Promise((r, o) => {
        let i = !1;
        if (n !== me.Text) {
          o(new Error("The Server-Sent Events transport only supports the 'Text' transfer format"));
          return;
        }
        let s;
        if (J.isBrowser || J.isWebWorker)
          s = new this._options.EventSource(e, { withCredentials: this._options.withCredentials });
        else {
          let a = this._httpClient.getCookieString(e),
            c = {};
          c.Cookie = a;
          let [l, u] = Bt();
          ((c[l] = u),
            (s = new this._options.EventSource(e, {
              withCredentials: this._options.withCredentials,
              headers: m(m({}, c), this._options.headers),
            })));
        }
        try {
          ((s.onmessage = (a) => {
            if (this.onreceive)
              try {
                (this._logger.log(
                  p.Trace,
                  `(SSE transport) data received. ${Ln(a.data, this._options.logMessageContent)}.`,
                ),
                  this.onreceive(a.data));
              } catch (c) {
                this._close(c);
                return;
              }
          }),
            (s.onerror = (a) => {
              i
                ? this._close()
                : o(
                    new Error(
                      'EventSource failed to connect. The connection could not be found on the server, either the connection ID is not present on the server, or a proxy is refusing/buffering the connection. If you have multiple servers check that sticky sessions are enabled.',
                    ),
                  );
            }),
            (s.onopen = () => {
              (this._logger.log(p.Information, `SSE connected to ${this._url}`),
                (this._eventSource = s),
                (i = !0),
                r());
            }));
        } catch (a) {
          o(a);
          return;
        }
      })
    );
  }
  async send(e) {
    return this._eventSource
      ? nl(this._logger, 'SSE', this._httpClient, this._url, e, this._options)
      : Promise.reject(new Error('Cannot send until the transport is connected'));
  }
  stop() {
    return (this._close(), Promise.resolve());
  }
  _close(e) {
    this._eventSource &&
      (this._eventSource.close(), (this._eventSource = void 0), this.onclose && this.onclose(e));
  }
};
var pl = class {
  constructor(e, n, r, o, i, s) {
    ((this._logger = r),
      (this._accessTokenFactory = n),
      (this._logMessageContent = o),
      (this._webSocketConstructor = i),
      (this._httpClient = e),
      (this.onreceive = null),
      (this.onclose = null),
      (this._headers = s));
  }
  async connect(e, n) {
    (K.isRequired(e, 'url'),
      K.isRequired(n, 'transferFormat'),
      K.isIn(n, me, 'transferFormat'),
      this._logger.log(p.Trace, '(WebSockets transport) Connecting.'));
    let r;
    return (
      this._accessTokenFactory && (r = await this._accessTokenFactory()),
      new Promise((o, i) => {
        e = e.replace(/^http/, 'ws');
        let s,
          a = this._httpClient.getCookieString(e),
          c = !1;
        if (J.isNode || J.isReactNative) {
          let l = {},
            [u, d] = Bt();
          ((l[u] = d),
            r && (l[Rr.Authorization] = `Bearer ${r}`),
            a && (l[Rr.Cookie] = a),
            (s = new this._webSocketConstructor(e, void 0, {
              headers: m(m({}, l), this._headers),
            })));
        } else
          r && (e += (e.indexOf('?') < 0 ? '?' : '&') + `access_token=${encodeURIComponent(r)}`);
        (s || (s = new this._webSocketConstructor(e)),
          n === me.Binary && (s.binaryType = 'arraybuffer'),
          (s.onopen = (l) => {
            (this._logger.log(p.Information, `WebSocket connected to ${e}.`),
              (this._webSocket = s),
              (c = !0),
              o());
          }),
          (s.onerror = (l) => {
            let u = null;
            (typeof ErrorEvent < 'u' && l instanceof ErrorEvent
              ? (u = l.error)
              : (u = 'There was an error with the transport'),
              this._logger.log(p.Information, `(WebSockets transport) ${u}.`));
          }),
          (s.onmessage = (l) => {
            if (
              (this._logger.log(
                p.Trace,
                `(WebSockets transport) data received. ${Ln(l.data, this._logMessageContent)}.`,
              ),
              this.onreceive)
            )
              try {
                this.onreceive(l.data);
              } catch (u) {
                this._close(u);
                return;
              }
          }),
          (s.onclose = (l) => {
            if (c) this._close(l);
            else {
              let u = null;
              (typeof ErrorEvent < 'u' && l instanceof ErrorEvent
                ? (u = l.error)
                : (u =
                    'WebSocket failed to connect. The connection could not be found on the server, either the endpoint may not be a SignalR endpoint, the connection ID is not present on the server, or there is a proxy blocking WebSockets. If you have multiple servers check that sticky sessions are enabled.'),
                i(new Error(u)));
            }
          }));
      })
    );
  }
  send(e) {
    return this._webSocket && this._webSocket.readyState === this._webSocketConstructor.OPEN
      ? (this._logger.log(
          p.Trace,
          `(WebSockets transport) sending data. ${Ln(e, this._logMessageContent)}.`,
        ),
        this._webSocket.send(e),
        Promise.resolve())
      : Promise.reject('WebSocket is not in the OPEN state');
  }
  stop() {
    return (this._webSocket && this._close(void 0), Promise.resolve());
  }
  _close(e) {
    (this._webSocket &&
      ((this._webSocket.onclose = () => {}),
      (this._webSocket.onmessage = () => {}),
      (this._webSocket.onerror = () => {}),
      this._webSocket.close(),
      (this._webSocket = void 0)),
      this._logger.log(p.Trace, '(WebSockets transport) socket closed.'),
      this.onclose &&
        (this._isCloseEvent(e) && (e.wasClean === !1 || e.code !== 1e3)
          ? this.onclose(
              new Error(
                `WebSocket closed with status code: ${e.code} (${e.reason || 'no reason given'}).`,
              ),
            )
          : e instanceof Error
            ? this.onclose(e)
            : this.onclose()));
  }
  _isCloseEvent(e) {
    return e && typeof e.wasClean == 'boolean' && typeof e.code == 'number';
  }
};
var dD = 100,
  gl = class {
    constructor(e, n = {}) {
      if (
        ((this._stopPromiseResolver = () => {}),
        (this.features = {}),
        (this._negotiateVersion = 1),
        K.isRequired(e, 'url'),
        (this._logger = cD(n.logger)),
        (this.baseUrl = this._resolveUrl(e)),
        (n = n || {}),
        (n.logMessageContent = n.logMessageContent === void 0 ? !1 : n.logMessageContent),
        typeof n.withCredentials == 'boolean' || n.withCredentials === void 0)
      )
        n.withCredentials = n.withCredentials === void 0 ? !0 : n.withCredentials;
      else throw new Error("withCredentials option was not a 'boolean' or 'undefined' value");
      n.timeout = n.timeout === void 0 ? 100 * 1e3 : n.timeout;
      let r = null,
        o = null;
      if (J.isNode && typeof Or < 'u') {
        let i = typeof __webpack_require__ == 'function' ? __non_webpack_require__ : Or;
        ((r = i('ws')), (o = i('eventsource')));
      }
      (!J.isNode && typeof WebSocket < 'u' && !n.WebSocket
        ? (n.WebSocket = WebSocket)
        : J.isNode && !n.WebSocket && r && (n.WebSocket = r),
        !J.isNode && typeof EventSource < 'u' && !n.EventSource
          ? (n.EventSource = EventSource)
          : J.isNode && !n.EventSource && typeof o < 'u' && (n.EventSource = o),
        (this._httpClient = new dl(n.httpClient || new sl(this._logger), n.accessTokenFactory)),
        (this._connectionState = 'Disconnected'),
        (this._connectionStarted = !1),
        (this._options = n),
        (this.onreceive = null),
        (this.onclose = null));
    }
    async start(e) {
      if (
        ((e = e || me.Binary),
        K.isIn(e, me, 'transferFormat'),
        this._logger.log(p.Debug, `Starting connection with transfer format '${me[e]}'.`),
        this._connectionState !== 'Disconnected')
      )
        return Promise.reject(
          new Error("Cannot start an HttpConnection that is not in the 'Disconnected' state."),
        );
      if (
        ((this._connectionState = 'Connecting'),
        (this._startInternalPromise = this._startInternal(e)),
        await this._startInternalPromise,
        this._connectionState === 'Disconnecting')
      ) {
        let n = 'Failed to start the HttpConnection before stop() was called.';
        return (this._logger.log(p.Error, n), await this._stopPromise, Promise.reject(new be(n)));
      } else if (this._connectionState !== 'Connected') {
        let n =
          "HttpConnection.startInternal completed gracefully but didn't enter the connection into the connected state!";
        return (this._logger.log(p.Error, n), Promise.reject(new be(n)));
      }
      this._connectionStarted = !0;
    }
    send(e) {
      return this._connectionState !== 'Connected'
        ? Promise.reject(
            new Error("Cannot send data if the connection is not in the 'Connected' State."),
          )
        : (this._sendQueue || (this._sendQueue = new Ch(this.transport)), this._sendQueue.send(e));
    }
    async stop(e) {
      if (this._connectionState === 'Disconnected')
        return (
          this._logger.log(
            p.Debug,
            `Call to HttpConnection.stop(${e}) ignored because the connection is already in the disconnected state.`,
          ),
          Promise.resolve()
        );
      if (this._connectionState === 'Disconnecting')
        return (
          this._logger.log(
            p.Debug,
            `Call to HttpConnection.stop(${e}) ignored because the connection is already in the disconnecting state.`,
          ),
          this._stopPromise
        );
      ((this._connectionState = 'Disconnecting'),
        (this._stopPromise = new Promise((n) => {
          this._stopPromiseResolver = n;
        })),
        await this._stopInternal(e),
        await this._stopPromise);
    }
    async _stopInternal(e) {
      this._stopError = e;
      try {
        await this._startInternalPromise;
      } catch {}
      if (this.transport) {
        try {
          await this.transport.stop();
        } catch (n) {
          (this._logger.log(p.Error, `HttpConnection.transport.stop() threw error '${n}'.`),
            this._stopConnection());
        }
        this.transport = void 0;
      } else
        this._logger.log(
          p.Debug,
          'HttpConnection.transport is undefined in HttpConnection.stop() because start() failed.',
        );
    }
    async _startInternal(e) {
      let n = this.baseUrl;
      ((this._accessTokenFactory = this._options.accessTokenFactory),
        (this._httpClient._accessTokenFactory = this._accessTokenFactory));
      try {
        if (this._options.skipNegotiation)
          if (this._options.transport === ye.WebSockets)
            ((this.transport = this._constructTransport(ye.WebSockets)),
              await this._startTransport(n, e));
          else
            throw new Error(
              'Negotiation can only be skipped when using the WebSocket transport directly.',
            );
        else {
          let r = null,
            o = 0;
          do {
            if (
              ((r = await this._getNegotiationResponse(n)),
              this._connectionState === 'Disconnecting' || this._connectionState === 'Disconnected')
            )
              throw new be('The connection was stopped during negotiation.');
            if (r.error) throw new Error(r.error);
            if (r.ProtocolVersion)
              throw new Error(
                'Detected a connection attempt to an ASP.NET SignalR Server. This client only supports connecting to an ASP.NET Core SignalR Server. See https://aka.ms/signalr-core-differences for details.',
              );
            if ((r.url && (n = r.url), r.accessToken)) {
              let i = r.accessToken;
              ((this._accessTokenFactory = () => i),
                (this._httpClient._accessToken = i),
                (this._httpClient._accessTokenFactory = void 0));
            }
            o++;
          } while (r.url && o < dD);
          if (o === dD && r.url) throw new Error('Negotiate redirection limit exceeded.');
          await this._createTransport(n, this._options.transport, r, e);
        }
        (this.transport instanceof cs && (this.features.inherentKeepAlive = !0),
          this._connectionState === 'Connecting' &&
            (this._logger.log(p.Debug, 'The HttpConnection connected successfully.'),
            (this._connectionState = 'Connected')));
      } catch (r) {
        return (
          this._logger.log(p.Error, 'Failed to start the connection: ' + r),
          (this._connectionState = 'Disconnected'),
          (this.transport = void 0),
          this._stopPromiseResolver(),
          Promise.reject(r)
        );
      }
    }
    async _getNegotiationResponse(e) {
      let n = {},
        [r, o] = Bt();
      n[r] = o;
      let i = this._resolveNegotiateUrl(e);
      this._logger.log(p.Debug, `Sending negotiation request: ${i}.`);
      try {
        let s = await this._httpClient.post(i, {
          content: '',
          headers: m(m({}, n), this._options.headers),
          timeout: this._options.timeout,
          withCredentials: this._options.withCredentials,
        });
        if (s.statusCode !== 200)
          return Promise.reject(
            new Error(`Unexpected status code returned from negotiate '${s.statusCode}'`),
          );
        let a = JSON.parse(s.content);
        return (
          (!a.negotiateVersion || a.negotiateVersion < 1) && (a.connectionToken = a.connectionId),
          a.useStatefulReconnect && this._options._useStatefulReconnect !== !0
            ? Promise.reject(
                new ss("Client didn't negotiate Stateful Reconnect but the server did."),
              )
            : a
        );
      } catch (s) {
        let a = 'Failed to complete negotiation with the server: ' + s;
        return (
          s instanceof nt &&
            s.statusCode === 404 &&
            (a =
              a +
              ' Either this is not a SignalR endpoint or there is a proxy blocking the connection.'),
          this._logger.log(p.Error, a),
          Promise.reject(new ss(a))
        );
      }
    }
    _createConnectUrl(e, n) {
      return n ? e + (e.indexOf('?') === -1 ? '?' : '&') + `id=${n}` : e;
    }
    async _createTransport(e, n, r, o) {
      let i = this._createConnectUrl(e, r.connectionToken);
      if (this._isITransport(n)) {
        (this._logger.log(
          p.Debug,
          'Connection was provided an instance of ITransport, using that directly.',
        ),
          (this.transport = n),
          await this._startTransport(i, o),
          (this.connectionId = r.connectionId));
        return;
      }
      let s = [],
        a = r.availableTransports || [],
        c = r;
      for (let l of a) {
        let u = this._resolveTransportOrError(l, n, o, c?.useStatefulReconnect === !0);
        if (u instanceof Error) (s.push(`${l.transport} failed:`), s.push(u));
        else if (this._isITransport(u)) {
          if (((this.transport = u), !c)) {
            try {
              c = await this._getNegotiationResponse(e);
            } catch (d) {
              return Promise.reject(d);
            }
            i = this._createConnectUrl(e, c.connectionToken);
          }
          try {
            (await this._startTransport(i, o), (this.connectionId = c.connectionId));
            return;
          } catch (d) {
            if (
              (this._logger.log(p.Error, `Failed to start the transport '${l.transport}': ${d}`),
              (c = void 0),
              s.push(new Xc(`${l.transport} failed: ${d}`, ye[l.transport])),
              this._connectionState !== 'Connecting')
            ) {
              let f = 'Failed to select transport before stop() was called.';
              return (this._logger.log(p.Debug, f), Promise.reject(new be(f)));
            }
          }
        }
      }
      return s.length > 0
        ? Promise.reject(
            new el(
              `Unable to connect to the server with any of the available transports. ${s.join(' ')}`,
              s,
            ),
          )
        : Promise.reject(
            new Error(
              'None of the transports supported by the client are supported by the server.',
            ),
          );
    }
    _constructTransport(e) {
      switch (e) {
        case ye.WebSockets:
          if (!this._options.WebSocket)
            throw new Error("'WebSocket' is not supported in your environment.");
          return new pl(
            this._httpClient,
            this._accessTokenFactory,
            this._logger,
            this._options.logMessageContent,
            this._options.WebSocket,
            this._options.headers || {},
          );
        case ye.ServerSentEvents:
          if (!this._options.EventSource)
            throw new Error("'EventSource' is not supported in your environment.");
          return new hl(
            this._httpClient,
            this._httpClient._accessToken,
            this._logger,
            this._options,
          );
        case ye.LongPolling:
          return new cs(this._httpClient, this._logger, this._options);
        default:
          throw new Error(`Unknown transport: ${e}.`);
      }
    }
    _startTransport(e, n) {
      return (
        (this.transport.onreceive = this.onreceive),
        this.features.reconnect
          ? (this.transport.onclose = async (r) => {
              let o = !1;
              if (this.features.reconnect)
                try {
                  (this.features.disconnected(),
                    await this.transport.connect(e, n),
                    await this.features.resend());
                } catch {
                  o = !0;
                }
              else {
                this._stopConnection(r);
                return;
              }
              o && this._stopConnection(r);
            })
          : (this.transport.onclose = (r) => this._stopConnection(r)),
        this.transport.connect(e, n)
      );
    }
    _resolveTransportOrError(e, n, r, o) {
      let i = ye[e.transport];
      if (i == null)
        return (
          this._logger.log(
            p.Debug,
            `Skipping transport '${e.transport}' because it is not supported by this client.`,
          ),
          new Error(
            `Skipping transport '${e.transport}' because it is not supported by this client.`,
          )
        );
      if (Z0(n, i))
        if (e.transferFormats.map((a) => me[a]).indexOf(r) >= 0) {
          if (
            (i === ye.WebSockets && !this._options.WebSocket) ||
            (i === ye.ServerSentEvents && !this._options.EventSource)
          )
            return (
              this._logger.log(
                p.Debug,
                `Skipping transport '${ye[i]}' because it is not supported in your environment.'`,
              ),
              new Kc(`'${ye[i]}' is not supported in your environment.`, i)
            );
          this._logger.log(p.Debug, `Selecting transport '${ye[i]}'.`);
          try {
            return (
              (this.features.reconnect = i === ye.WebSockets ? o : void 0),
              this._constructTransport(i)
            );
          } catch (a) {
            return a;
          }
        } else
          return (
            this._logger.log(
              p.Debug,
              `Skipping transport '${ye[i]}' because it does not support the requested transfer format '${me[r]}'.`,
            ),
            new Error(`'${ye[i]}' does not support ${me[r]}.`)
          );
      else
        return (
          this._logger.log(
            p.Debug,
            `Skipping transport '${ye[i]}' because it was disabled by the client.`,
          ),
          new Jc(`'${ye[i]}' is disabled by the client.`, i)
        );
    }
    _isITransport(e) {
      return e && typeof e == 'object' && 'connect' in e;
    }
    _stopConnection(e) {
      if (
        (this._logger.log(
          p.Debug,
          `HttpConnection.stopConnection(${e}) called while in state ${this._connectionState}.`,
        ),
        (this.transport = void 0),
        (e = this._stopError || e),
        (this._stopError = void 0),
        this._connectionState === 'Disconnected')
      ) {
        this._logger.log(
          p.Debug,
          `Call to HttpConnection.stopConnection(${e}) was ignored because the connection is already in the disconnected state.`,
        );
        return;
      }
      if (this._connectionState === 'Connecting')
        throw (
          this._logger.log(
            p.Warning,
            `Call to HttpConnection.stopConnection(${e}) was ignored because the connection is still in the connecting state.`,
          ),
          new Error(
            `HttpConnection.stopConnection(${e}) was called while the connection is still in the connecting state.`,
          )
        );
      if (
        (this._connectionState === 'Disconnecting' && this._stopPromiseResolver(),
        e
          ? this._logger.log(p.Error, `Connection disconnected with error '${e}'.`)
          : this._logger.log(p.Information, 'Connection disconnected.'),
        this._sendQueue &&
          (this._sendQueue.stop().catch((n) => {
            this._logger.log(p.Error, `TransportSendQueue.stop() threw error '${n}'.`);
          }),
          (this._sendQueue = void 0)),
        (this.connectionId = void 0),
        (this._connectionState = 'Disconnected'),
        this._connectionStarted)
      ) {
        this._connectionStarted = !1;
        try {
          this.onclose && this.onclose(e);
        } catch (n) {
          this._logger.log(p.Error, `HttpConnection.onclose(${e}) threw error '${n}'.`);
        }
      }
    }
    _resolveUrl(e) {
      if (e.lastIndexOf('https://', 0) === 0 || e.lastIndexOf('http://', 0) === 0) return e;
      if (!J.isBrowser) throw new Error(`Cannot resolve '${e}'.`);
      let n = window.document.createElement('a');
      return (
        (n.href = e),
        this._logger.log(p.Information, `Normalizing '${e}' to '${n.href}'.`),
        n.href
      );
    }
    _resolveNegotiateUrl(e) {
      let n = new URL(e);
      n.pathname.endsWith('/') ? (n.pathname += 'negotiate') : (n.pathname += '/negotiate');
      let r = new URLSearchParams(n.searchParams);
      return (
        r.has('negotiateVersion') ||
          r.append('negotiateVersion', this._negotiateVersion.toString()),
        r.has('useStatefulReconnect')
          ? r.get('useStatefulReconnect') === 'true' && (this._options._useStatefulReconnect = !0)
          : this._options._useStatefulReconnect === !0 && r.append('useStatefulReconnect', 'true'),
        (n.search = r.toString()),
        n.toString()
      );
    }
  };
function Z0(t, e) {
  return !t || (e & t) !== 0;
}
var Ch = class t {
    constructor(e) {
      ((this._transport = e),
        (this._buffer = []),
        (this._executing = !0),
        (this._sendBufferedData = new Ro()),
        (this._transportResult = new Ro()),
        (this._sendLoopPromise = this._sendLoop()));
    }
    send(e) {
      return (
        this._bufferData(e),
        this._transportResult || (this._transportResult = new Ro()),
        this._transportResult.promise
      );
    }
    stop() {
      return ((this._executing = !1), this._sendBufferedData.resolve(), this._sendLoopPromise);
    }
    _bufferData(e) {
      if (this._buffer.length && typeof this._buffer[0] != typeof e)
        throw new Error(
          `Expected data to be of type ${typeof this._buffer} but was of type ${typeof e}`,
        );
      (this._buffer.push(e), this._sendBufferedData.resolve());
    }
    async _sendLoop() {
      for (;;) {
        if ((await this._sendBufferedData.promise, !this._executing)) {
          this._transportResult && this._transportResult.reject('Connection stopped.');
          break;
        }
        this._sendBufferedData = new Ro();
        let e = this._transportResult;
        this._transportResult = void 0;
        let n =
          typeof this._buffer[0] == 'string'
            ? this._buffer.join('')
            : t._concatBuffers(this._buffer);
        this._buffer.length = 0;
        try {
          (await this._transport.send(n), e.resolve());
        } catch (r) {
          e.reject(r);
        }
      }
    }
    static _concatBuffers(e) {
      let n = e.map((i) => i.byteLength).reduce((i, s) => i + s),
        r = new Uint8Array(n),
        o = 0;
      for (let i of e) (r.set(new Uint8Array(i), o), (o += i.byteLength));
      return r.buffer;
    }
  },
  Ro = class {
    constructor() {
      this.promise = new Promise((e, n) => ([this._resolver, this._rejecter] = [e, n]));
    }
    resolve() {
      this._resolver();
    }
    reject(e) {
      this._rejecter(e);
    }
  };
var Y0 = 'json',
  ml = class {
    constructor() {
      ((this.name = Y0), (this.version = 2), (this.transferFormat = me.Text));
    }
    parseMessages(e, n) {
      if (typeof e != 'string')
        throw new Error('Invalid input for JSON hub protocol. Expected a string.');
      if (!e) return [];
      n === null && (n = Ut.instance);
      let r = rt.parse(e),
        o = [];
      for (let i of r) {
        let s = JSON.parse(i);
        if (typeof s.type != 'number') throw new Error('Invalid payload.');
        switch (s.type) {
          case x.Invocation:
            this._isInvocationMessage(s);
            break;
          case x.StreamItem:
            this._isStreamItemMessage(s);
            break;
          case x.Completion:
            this._isCompletionMessage(s);
            break;
          case x.Ping:
            break;
          case x.Close:
            break;
          case x.Ack:
            this._isAckMessage(s);
            break;
          case x.Sequence:
            this._isSequenceMessage(s);
            break;
          default:
            n.log(p.Information, "Unknown message type '" + s.type + "' ignored.");
            continue;
        }
        o.push(s);
      }
      return o;
    }
    writeMessage(e) {
      return rt.write(JSON.stringify(e));
    }
    _isInvocationMessage(e) {
      (this._assertNotEmptyString(e.target, 'Invalid payload for Invocation message.'),
        e.invocationId !== void 0 &&
          this._assertNotEmptyString(e.invocationId, 'Invalid payload for Invocation message.'));
    }
    _isStreamItemMessage(e) {
      if (
        (this._assertNotEmptyString(e.invocationId, 'Invalid payload for StreamItem message.'),
        e.item === void 0)
      )
        throw new Error('Invalid payload for StreamItem message.');
    }
    _isCompletionMessage(e) {
      if (e.result && e.error) throw new Error('Invalid payload for Completion message.');
      (!e.result &&
        e.error &&
        this._assertNotEmptyString(e.error, 'Invalid payload for Completion message.'),
        this._assertNotEmptyString(e.invocationId, 'Invalid payload for Completion message.'));
    }
    _isAckMessage(e) {
      if (typeof e.sequenceId != 'number') throw new Error('Invalid SequenceId for Ack message.');
    }
    _isSequenceMessage(e) {
      if (typeof e.sequenceId != 'number')
        throw new Error('Invalid SequenceId for Sequence message.');
    }
    _assertNotEmptyString(e, n) {
      if (typeof e != 'string' || e === '') throw new Error(n);
    }
  };
var Q0 = {
  trace: p.Trace,
  debug: p.Debug,
  info: p.Information,
  information: p.Information,
  warn: p.Warning,
  warning: p.Warning,
  error: p.Error,
  critical: p.Critical,
  none: p.None,
};
function K0(t) {
  let e = Q0[t.toLowerCase()];
  if (typeof e < 'u') return e;
  throw new Error(`Unknown log level: ${t}`);
}
var ls = class {
  configureLogging(e) {
    if ((K.isRequired(e, 'logging'), J0(e))) this.logger = e;
    else if (typeof e == 'string') {
      let n = K0(e);
      this.logger = new xr(n);
    } else this.logger = new xr(e);
    return this;
  }
  withUrl(e, n) {
    return (
      K.isRequired(e, 'url'),
      K.isNotEmpty(e, 'url'),
      (this.url = e),
      typeof n == 'object'
        ? (this.httpConnectionOptions = m(m({}, this.httpConnectionOptions), n))
        : (this.httpConnectionOptions = O(m({}, this.httpConnectionOptions), { transport: n })),
      this
    );
  }
  withHubProtocol(e) {
    return (K.isRequired(e, 'protocol'), (this.protocol = e), this);
  }
  withAutomaticReconnect(e) {
    if (this.reconnectPolicy) throw new Error('A reconnectPolicy has already been set.');
    return (
      e
        ? Array.isArray(e)
          ? (this.reconnectPolicy = new as(e))
          : (this.reconnectPolicy = e)
        : (this.reconnectPolicy = new as()),
      this
    );
  }
  withServerTimeout(e) {
    return (K.isRequired(e, 'milliseconds'), (this._serverTimeoutInMilliseconds = e), this);
  }
  withKeepAliveInterval(e) {
    return (K.isRequired(e, 'milliseconds'), (this._keepAliveIntervalInMilliseconds = e), this);
  }
  withStatefulReconnect(e) {
    return (
      this.httpConnectionOptions === void 0 && (this.httpConnectionOptions = {}),
      (this.httpConnectionOptions._useStatefulReconnect = !0),
      (this._statefulReconnectBufferSize = e?.bufferSize),
      this
    );
  }
  build() {
    let e = this.httpConnectionOptions || {};
    if ((e.logger === void 0 && (e.logger = this.logger), !this.url))
      throw new Error(
        "The 'HubConnectionBuilder.withUrl' method must be called before building the connection.",
      );
    let n = new gl(this.url, e);
    return ul.create(
      n,
      this.logger || Ut.instance,
      this.protocol || new ml(),
      this.reconnectPolicy,
      this._serverTimeoutInMilliseconds,
      this._keepAliveIntervalInMilliseconds,
      this._statefulReconnectBufferSize,
    );
  }
};
function J0(t) {
  return t.log !== void 0;
}
var vl = class t {
  connection;
  currentGroup;
  timeUpdateSubject = new ne();
  seekSubject = new ne();
  onTimeUpdate = this.timeUpdateSubject.asObservable();
  onSeek = this.seekSubject.asObservable();
  async connect(e) {
    if (this.connection?.state !== 'Connected') {
      var n = new URL(e),
        r = `${n.origin}/hubs/player`;
      ((this.connection = new ls().withUrl(r).withAutomaticReconnect().build()),
        this.connection.on('ReceiveTimeUpdate', (o, i, s) => {
          this.timeUpdateSubject.next({ connectionId: o, position: i, isPlaying: s });
        }),
        this.connection.on('ReceiveSeek', (o, i) => {
          this.seekSubject.next({ connectionId: o, position: i });
        }),
        await this.connection.start());
    }
  }
  async disconnect() {
    this.connection?.state === 'Connected' && (await this.connection.stop());
  }
  async joinGroup(e) {
    (this.currentGroup && (await this.connection?.invoke('LeaveGroup', this.currentGroup)),
      (this.currentGroup = e),
      await this.connection?.invoke('JoinGroup', e));
  }
  async leaveGroup(e) {
    (await this.connection?.invoke('LeaveGroup', e), (this.currentGroup = void 0));
  }
  async sendTimeUpdate(e, n, r) {
    await this.connection?.invoke('BroadcastTimeUpdate', e, n, r);
  }
  async sendSeek(e, n) {
    await this.connection?.invoke('BroadcastSeek', e, n);
  }
  static ɵfac = function (n) {
    return new (n || t)();
  };
  static ɵprov = _({ token: t, factory: t.ɵfac, providedIn: 'root' });
};
var eT = ['video'],
  tT = ['player'];
function nT(t, e) {
  (t & 1 && (je(0, 'div', 6), S(1), Ve()), t & 2 && (N(), br(e)));
}
function rT(t, e) {
  if (
    (t & 1 &&
      (je(0, 'div', 3)(1, 'div', 5)(2, 'div'),
      S(3, 'Failed to load video'),
      Ve(),
      en(4, nT, 2, 1, 'div', 6),
      je(5, 'div', 7),
      S(6, 'If this is MKV/AVI/WMV, your browser may not support it.'),
      Ve()()()),
    t & 2)
  ) {
    let n,
      r = le();
    (N(4), tn((n = r.errorDetails()) ? 4 : -1, n));
  }
}
function oT(t, e) {
  t & 1 && (je(0, 'div', 10), S(1, ' Loading... '), Ve());
}
function iT(t, e) {
  if (t & 1) {
    let n = so();
    (je(0, 'div', 4)(1, 'video', 8, 0),
      _r('canplay', function () {
        Ze(n);
        let o = le();
        return Ye(o.onCanPlay());
      })('error', function () {
        Ze(n);
        let o = le();
        return Ye(o.onError());
      })('loadedmetadata', function () {
        Ze(n);
        let o = le();
        return Ye(o.onLoadedMetadata());
      })('playing', function () {
        Ze(n);
        let o = le();
        return Ye(o.onPlaying());
      }),
      Ve(),
      je(3, 'button', 9),
      _r('click', function () {
        Ze(n);
        let o = le();
        return Ye(o.close.emit());
      }),
      S(4, ' \u2715 '),
      Ve(),
      en(5, oT, 2, 0, 'div', 10),
      Ve());
  }
  if (t & 2) {
    let n = le();
    (N(),
      Je('opacity-0', n.loading()),
      Ka('src', n.src, Kt),
      N(2),
      Ja('opacity', n.hovering() || n.fullscreen() ? '1' : '0'),
      Je('pointer-events-none', !(n.hovering() || n.fullscreen())),
      N(2),
      tn(n.loading() ? 5 : -1));
  }
}
var yl = class t {
  constructor(e) {
    this.signalr = e;
  }
  signalr;
  id = '';
  src = '';
  title = '';
  close = new ue();
  videoRef;
  playerRef;
  loading = U(!0);
  error = U(!1);
  errorDetails = U(null);
  hovering = U(!1);
  fullscreen = U(!1);
  syncing = !1;
  ngAfterViewInit() {
    let e = this.videoRef?.nativeElement,
      n = this.playerRef?.nativeElement;
    if (e && n) {
      let s = e,
        a = n;
      ((s.requestFullscreen = () => a.requestFullscreen()),
        (s.webkitRequestFullscreen = () => a.webkitRequestFullscreen()));
    }
    if (!this.id || !e) return;
    this.signalr.connect(an.backendUrl).then(() => {
      this.signalr.joinGroup(this.id);
    });
    let r = () => {
      this.syncing || this.signalr.sendTimeUpdate(this.id, e.currentTime, !e.paused);
    };
    (e.addEventListener('timeupdate', r),
      e.addEventListener('play', () => this.signalr.sendTimeUpdate(this.id, e.currentTime, !0)),
      e.addEventListener('pause', () => this.signalr.sendTimeUpdate(this.id, e.currentTime, !1)),
      e.addEventListener('seeked', () => this.signalr.sendSeek(this.id, e.currentTime)));
    let o = this.signalr.onTimeUpdate.subscribe(({ position: s, isPlaying: a }) => {
        Math.abs(e.currentTime - s) > 1 &&
          ((this.syncing = !0),
          (e.currentTime = s),
          a && e.paused ? e.play() : !a && !e.paused && e.pause(),
          setTimeout(() => (this.syncing = !1), 500));
      }),
      i = this.signalr.onSeek.subscribe(({ position: s }) => {
        Math.abs(e.currentTime - s) > 1 &&
          ((this.syncing = !0), (e.currentTime = s), setTimeout(() => (this.syncing = !1), 500));
      });
    this._unsub = () => {
      (o.unsubscribe(),
        i.unsubscribe(),
        e.removeEventListener('timeupdate', r),
        e.removeEventListener('play', () =>
          this.signalr.sendTimeUpdate(this.id, e.currentTime, !0),
        ),
        e.removeEventListener('pause', () =>
          this.signalr.sendTimeUpdate(this.id, e.currentTime, !1),
        ),
        e.removeEventListener('seeked', () => this.signalr.sendSeek(this.id, e.currentTime)));
    };
  }
  ngOnDestroy() {
    (this.id && this.signalr.leaveGroup(this.id), this.signalr.disconnect());
    let e = this._unsub;
    typeof e == 'function' && e();
  }
  onFullscreenChange() {
    let e = document.fullscreenElement || document.webkitFullscreenElement;
    this.fullscreen.set(this.playerRef?.nativeElement === e);
  }
  onEscape() {
    this.close.emit();
  }
  onLoadedMetadata() {
    let e = this.videoRef?.nativeElement;
    e && ((e.style.width = '100%'), (e.style.height = '100%'));
  }
  onPlaying() {
    this.loading.set(!1);
  }
  onCanPlay() {
    this.loading.set(!1);
  }
  onError() {
    (this.loading.set(!1), this.error.set(!0));
    let e = this.videoRef?.nativeElement;
    if (e) {
      let n = e.error?.code ?? null,
        r = n !== null ? `Error code: ${n}` : '',
        o = this.src.split('.').pop()?.toUpperCase() ?? '';
      this.errorDetails.set(
        r || o ? `${o ? o + ' format' : ''}${r ? ' \u2014 ' + r : ''}`.trim() : null,
      );
    }
  }
  static ɵfac = function (n) {
    return new (n || t)(j(vl));
  };
  static ɵcmp = Ae({
    type: t,
    selectors: [['app-video-player']],
    viewQuery: function (n, r) {
      if ((n & 1 && ao(eT, 5)(tT, 5), n & 2)) {
        let o;
        (Er((o = Cr())) && (r.videoRef = o.first), Er((o = Cr())) && (r.playerRef = o.first));
      }
    },
    hostBindings: function (n, r) {
      n & 1 &&
        Y(
          'fullscreenchange',
          function () {
            return r.onFullscreenChange();
          },
          Si,
        )(
          'webkitfullscreenchange',
          function () {
            return r.onFullscreenChange();
          },
          Si,
        )(
          'keydown.escape',
          function () {
            return r.onEscape();
          },
          Si,
        );
    },
    inputs: { id: 'id', src: 'src', title: 'title' },
    outputs: { close: 'close' },
    decls: 4,
    vars: 1,
    consts: [
      ['video', ''],
      [1, 'fixed', 'inset-0', 'z-50', 'bg-black/95', 3, 'click'],
      [1, 'relative', 'h-full', 'w-full', 3, 'click', 'mouseenter', 'mouseleave'],
      [
        1,
        'flex',
        'aspect-video',
        'w-full',
        'items-center',
        'justify-center',
        'bg-black',
        'text-[#00FF41]',
      ],
      [1, 'relative', 'h-full', 'w-full', 'bg-black'],
      [1, 'text-center'],
      [1, 'mt-2', 'text-sm', 'opacity-80'],
      [1, 'mt-2', 'text-xs', 'opacity-60'],
      [
        'preload',
        'metadata',
        'controls',
        '',
        'autoplay',
        '',
        'muted',
        '',
        'playsinline',
        '',
        1,
        'absolute',
        'inset-0',
        'object-contain',
        'bg-black',
        3,
        'canplay',
        'error',
        'loadedmetadata',
        'playing',
        'src',
      ],
      [
        'type',
        'button',
        'aria-label',
        'Close player',
        1,
        'absolute',
        'top-4',
        'right-4',
        'z-10',
        'cursor-pointer',
        'rounded-lg',
        'border-2',
        'border-[#00FF41]',
        'bg-black',
        'px-4',
        'py-2',
        'text-xl',
        'text-[#00FF41]',
        'transition-opacity',
        'duration-200',
        'hover:bg-[#00FF41]',
        'hover:text-black',
        3,
        'click',
      ],
      [
        1,
        'absolute',
        'inset-0',
        'flex',
        'items-center',
        'justify-center',
        'text-xl',
        'text-[#00FF41]',
      ],
    ],
    template: function (n, r) {
      (n & 1 &&
        (je(0, 'div', 1),
        _r('click', function () {
          return r.close.emit();
        }),
        je(1, 'div', 2),
        _r('click', function (i) {
          return i.stopPropagation();
        })('mouseenter', function () {
          return r.hovering.set(!0);
        })('mouseleave', function () {
          return r.hovering.set(!1);
        }),
        en(2, rT, 7, 1, 'div', 3)(3, iT, 6, 8, 'div', 4),
        Ve()()),
        n & 2 && (N(2), tn(r.error() ? 2 : 3)));
    },
    encapsulation: 2,
  });
};
var sT = ['castSlider'],
  aT = (t, e) => e.name + '|' + e.character;
function cT(t, e) {
  if ((t & 1 && (y(0, 'p', 11), S(1), b()), t & 2)) {
    let n = le().ngIf;
    (N(), Be(' ', n.genres == null ? null : n.genres.join(', '), ' '));
  }
}
function lT(t, e) {
  if ((t & 1 && (y(0, 'p', 11), S(1), b()), t & 2)) {
    let n = le().ngIf,
      r = le();
    (N(), Be(' ', r.formatRuntime(n.runtime), ' '));
  }
}
function uT(t, e) {
  if (
    (t & 1 &&
      (y(0, 'div', 26), ce(1, 'img', 27), y(2, 'p', 28), S(3), b(), y(4, 'p', 29), S(5), b()()),
    t & 2)
  ) {
    let n = e.$implicit,
      r = le(2);
    (N(),
      ae('src', r.getPosterUrl(n.profileUrl), Kt)('alt', n.name),
      N(2),
      Be(' ', n.name, ' '),
      N(2),
      Be(' ', n.character, ' '));
  }
}
function dT(t, e) {
  if (t & 1) {
    let n = so();
    (y(0, 'div', 5)(1, 'div', 6)(2, 'div'),
      ce(3, 'img', 7),
      b(),
      y(4, 'div', 8)(5, 'h1', 9),
      S(6),
      b(),
      y(7, 'p', 10),
      S(8),
      b(),
      y(9, 'p', 11),
      S(10, ' Directed by '),
      y(11, 'span', 12),
      S(12),
      b()(),
      yr(13, cT, 2, 1, 'p', 13)(14, lT, 2, 1, 'p', 13),
      y(15, 'div', 14)(16, 'button', 15),
      Y('click', function () {
        Ze(n);
        let o = le();
        return Ye(o.playMovie());
      }),
      S(17, ' PLAY '),
      b()(),
      y(18, 'p', 16),
      S(19),
      b()()(),
      y(20, 'div', 5)(21, 'div', 17)(22, 'h1', 18),
      S(23, ' Cast '),
      b(),
      y(24, 'div', 19)(25, 'button', 20),
      Y('click', function () {
        Ze(n);
        let o = le();
        return Ye(o.slideCast('previous'));
      }),
      Pe(),
      y(26, 'svg', 21),
      ce(27, 'path', 22),
      b()(),
      Le(),
      y(28, 'button', 20),
      Y('click', function () {
        Ze(n);
        let o = le();
        return Ye(o.slideCast('next'));
      }),
      Pe(),
      y(29, 'svg', 21),
      ce(30, 'path', 23),
      b()()()(),
      Le(),
      y(31, 'div', 24, 0)(33, 'div', 25),
      yf(34, uT, 6, 4, 'div', 26, aT),
      b()()()());
  }
  if (t & 2) {
    let n = e.ngIf,
      r = le();
    (N(3),
      ae('src', r.getPosterUrl(n.posterUrl), Kt)('alt', n.title),
      N(3),
      Be(' ', n.title, ' '),
      N(2),
      Be(' ', n.year, ' '),
      N(4),
      br(n.director),
      N(),
      ae('ngIf', n.genres == null ? null : n.genres.length),
      N(),
      ae('ngIf', n.runtime),
      N(2),
      ae('disabled', !n.filePath),
      N(3),
      br(n.overview),
      N(6),
      ae('disabled', r.prevDisabled),
      N(3),
      ae('disabled', r.nextDisabled),
      N(6),
      Df(n.cast));
  }
}
function fT(t, e) {
  t & 1 && (y(0, 'div', 30), S(1, 'Loading...'), b());
}
function hT(t, e) {
  if (t & 1) {
    let n = so();
    (y(0, 'app-video-player', 31),
      Y('close', function () {
        Ze(n);
        let o = le();
        return Ye(o.showPlayer.set(!1));
      }),
      b());
  }
  if (t & 2) {
    let n = e,
      r = le();
    ae('id', n.id)('src', r.getStreamUrl(n.id))('title', n.title);
  }
}
var ko = class t {
  constructor(e, n, r, o) {
    this.movieService = e;
    this.route = n;
    this.router = r;
    this.cd = o;
  }
  movieService;
  route;
  router;
  cd;
  movie = U(null);
  showPlayer = U(!1);
  prevDisabled = !0;
  nextDisabled = !1;
  ssr = typeof document > 'u';
  boundOnSliderScroll = this.onSliderScroll.bind(this);
  castSliderRef;
  ngOnInit() {
    let e = this.route.snapshot.paramMap.get('id');
    e &&
      this.movieService.getMovieById(e).subscribe({
        next: (n) => this.movie.set(n),
        error: () => {
          let n = this.restoreTitle(e);
          this.movieService
            .getMovieByTitle(n)
            .subscribe({
              next: (r) => this.movie.set(r),
              error: (r) => console.error('Failed to load movie:', r),
            });
        },
      });
  }
  ngAfterViewInit() {
    if (this.ssr) return;
    let e = this.castSliderRef?.nativeElement;
    e &&
      (e.addEventListener('scroll', this.boundOnSliderScroll),
      e.addEventListener('scrollend', this.recalcButtons),
      this.recalcButtons());
  }
  ngOnDestroy() {
    if (this.ssr) return;
    let e = this.castSliderRef?.nativeElement;
    e &&
      (e.removeEventListener('scroll', this.boundOnSliderScroll),
      e.removeEventListener('scrollend', this.recalcButtons));
  }
  createUrlTitle(e) {
    return e
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-');
  }
  restoreTitle(e) {
    return e.replace(/-/g, ' ');
  }
  getPosterUrl(e) {
    return e || 'assets/no-poster.svg';
  }
  getStreamUrl(e) {
    return this.movieService.getStreamUrl(e);
  }
  formatRuntime(e) {
    if (e == null) return '';
    let n = Math.floor(e / 60),
      r = e % 60;
    return `${n}h ${r}m`;
  }
  playMovie() {
    this.showPlayer.set(!0);
  }
  slideCast(e) {
    if (this.ssr) return;
    let n = this.castSliderRef?.nativeElement;
    if (!n || (e === 'previous' && this.prevDisabled) || (e === 'next' && this.nextDisabled))
      return;
    let r = 1812;
    n.scrollBy({ left: e === 'next' ? r : -r, behavior: 'smooth' });
  }
  recalcButtons() {
    if (this.ssr) return;
    let e = this.castSliderRef?.nativeElement;
    if (!e) return;
    let n = Math.max(0, e.scrollWidth - e.clientWidth),
      r = e.scrollLeft;
    ((this.prevDisabled = Math.round(r) <= 0), (this.nextDisabled = Math.round(r) >= n));
  }
  onSliderScroll() {
    this.recalcButtons();
  }
  static ɵfac = function (n) {
    return new (n || t)(j(No), j(It), j(On), j(Mn));
  };
  static ɵcmp = Ae({
    type: t,
    selectors: [['app-film-details']],
    viewQuery: function (n, r) {
      if ((n & 1 && ao(sT, 5), n & 2)) {
        let o;
        Er((o = Cr())) && (r.castSliderRef = o.first);
      }
    },
    decls: 4,
    vars: 3,
    consts: [
      ['castSlider', ''],
      [1, 'm-6'],
      ['class', 'flex flex-col gap-6', 4, 'ngIf'],
      ['class', 'p-8 text-3xl text-[#00FF41]', 4, 'ngIf'],
      [3, 'id', 'src', 'title'],
      [1, 'flex', 'flex-col', 'gap-6'],
      [1, 'flex', 'flex-row'],
      [1, 'h-auto', 'w-75', 'rounded-lg', 'border-2', 'border-[#00FF41]', 3, 'src', 'alt'],
      [1, 'ml-12', 'flex', 'flex-col', 'text-[#00FF41]'],
      [1, 'text-6xl', 2, 'font-family', "'Ivy Presto', serif"],
      [1, 'mt-4', 'text-2xl', 'font-bold', 'text-[#008F11]'],
      [1, 'text-2xl', 'font-bold', 'text-[#008F11]'],
      [1, 'text-[#00FF41]'],
      ['class', 'text-2xl font-bold text-[#008F11]', 4, 'ngIf'],
      ['appScramble', '', 1, 'h-max', 'w-max'],
      [
        1,
        'scramble-target',
        'mt-4',
        'cursor-pointer',
        'rounded-lg',
        'border-2',
        'border-[#00FF41]',
        'bg-black',
        'px-20',
        'py-2',
        'text-[#00FF41]',
        'hover:bg-[#00FF41]',
        'hover:text-black',
        2,
        'font-family',
        "'MADE Outer Sans', sans-serif",
        3,
        'click',
        'disabled',
      ],
      [1, 'mt-4', 'max-w-2xl', 'text-lg'],
      [1, 'flex'],
      [1, 'text-3xl', 'font-bold', 'text-[#00FF41]', 2, 'font-family', "'Ivy Presto', serif"],
      [1, 'ml-auto', 'flex', 'gap-2'],
      [
        1,
        'cursor-pointer',
        'rounded-full',
        'border-2',
        'border-[#00FF41]',
        'bg-black',
        'px-3',
        'text-[#00FF41]',
        'hover:bg-[#00FF41]',
        'hover:text-black',
        'disabled:cursor-default',
        'disabled:opacity-0',
        3,
        'click',
        'disabled',
      ],
      [
        'xmlns',
        'http://www.w3.org/2000/svg',
        'fill',
        'none',
        'viewBox',
        '0 0 24 24',
        'stroke-width',
        '1.5',
        'stroke',
        'currentColor',
        1,
        'size-6',
      ],
      ['stroke-linecap', 'round', 'stroke-linejoin', 'round', 'd', 'M15.75 19.5 8.25 12l7.5-7.5'],
      ['stroke-linecap', 'round', 'stroke-linejoin', 'round', 'd', 'm8.25 4.5 7.5 7.5-7.5 7.5'],
      [
        1,
        'cast-slider',
        'relative',
        'overflow-x-auto',
        'scroll-smooth',
        'rounded-lg',
        'border-2',
        'border-[#00FF41]',
        'bg-black',
      ],
      [1, 'flex', 'gap-4', 'px-4', 'pt-4', 2, 'width', 'max-content'],
      [1, 'flex', 'w-33.75', 'flex-col', 'items-center'],
      [1, 'rounded-lg', 'border-2', 'border-[#00FF41]', 'object-cover', 3, 'src', 'alt'],
      [1, 'mt-2', 'w-full', 'text-center', 'text-xs', 'font-bold', 'text-[#00FF41]'],
      [1, 'w-full', 'truncate', 'text-center', 'text-xs', 'text-[#008F11]'],
      [1, 'p-8', 'text-3xl', 'text-[#00FF41]'],
      [3, 'close', 'id', 'src', 'title'],
    ],
    template: function (n, r) {
      if (
        (n & 1 &&
          (y(0, 'div', 1),
          yr(1, dT, 36, 11, 'div', 2)(2, fT, 2, 0, 'div', 3),
          en(3, hT, 1, 3, 'app-video-player', 4),
          b()),
        n & 2)
      ) {
        let o;
        (N(),
          ae('ngIf', r.movie()),
          N(),
          ae('ngIf', !r.movie()),
          N(),
          tn((o = r.showPlayer() && r.movie()) ? 3 : -1, o));
      }
    },
    dependencies: [Nn, Rf, Fn, yl],
    styles: [
      '.cast-slider[_ngcontent-%COMP%]{scrollbar-width:none;-ms-overflow-style:none}.cast-slider[_ngcontent-%COMP%]::-webkit-scrollbar{display:none}',
    ],
  });
};
var Dl = class t {
  static ɵfac = function (n) {
    return new (n || t)();
  };
  static ɵcmp = Ae({
    type: t,
    selectors: [['app-anime']],
    decls: 3,
    vars: 0,
    consts: [
      [1, 'm-6', 'text-[#00FF41]'],
      [1, 'text-3xl', 'font-bold', 'mb-6', 2, 'font-family', "'MADE Outer Sans', sans-serif"],
    ],
    template: function (n, r) {
      n & 1 && (je(0, 'div', 0)(1, 'h1', 1), S(2, 'ANIME'), Ve()());
    },
    encapsulation: 2,
  });
};
var DD = (() => {
    class t {
      _renderer;
      _elementRef;
      onChange = (n) => {};
      onTouched = () => {};
      constructor(n, r) {
        ((this._renderer = n), (this._elementRef = r));
      }
      setProperty(n, r) {
        this._renderer.setProperty(this._elementRef.nativeElement, n, r);
      }
      registerOnTouched(n) {
        this.onTouched = n;
      }
      registerOnChange(n) {
        this.onChange = n;
      }
      setDisabledState(n) {
        this.setProperty('disabled', n);
      }
      static ɵfac = function (r) {
        return new (r || t)(j(mr), j(Ke));
      };
      static ɵdir = Re({ type: t });
    }
    return t;
  })(),
  pT = (() => {
    class t extends DD {
      static ɵfac = (() => {
        let n;
        return function (o) {
          return (n || (n = pr(t)))(o || t);
        };
      })();
      static ɵdir = Re({ type: t, features: [vr] });
    }
    return t;
  })(),
  _D = new E('');
var gT = { provide: _D, useExisting: tr(() => wl), multi: !0 };
function mT() {
  let t = dt() ? dt().getUserAgent() : '';
  return /android (\d+)/.test(t.toLowerCase());
}
var vT = new E(''),
  wl = (() => {
    class t extends DD {
      _compositionMode;
      _composing = !1;
      constructor(n, r, o) {
        (super(n, r),
          (this._compositionMode = o),
          this._compositionMode == null && (this._compositionMode = !mT()));
      }
      writeValue(n) {
        let r = n ?? '';
        this.setProperty('value', r);
      }
      _handleInput(n) {
        (!this._compositionMode || (this._compositionMode && !this._composing)) && this.onChange(n);
      }
      _compositionStart() {
        this._composing = !0;
      }
      _compositionEnd(n) {
        ((this._composing = !1), this._compositionMode && this.onChange(n));
      }
      static ɵfac = function (r) {
        return new (r || t)(j(mr), j(Ke), j(vT, 8));
      };
      static ɵdir = Re({
        type: t,
        selectors: [
          ['input', 'formControlName', '', 3, 'type', 'checkbox'],
          ['textarea', 'formControlName', ''],
          ['input', 'formControl', '', 3, 'type', 'checkbox'],
          ['textarea', 'formControl', ''],
          ['input', 'ngModel', '', 3, 'type', 'checkbox'],
          ['textarea', 'ngModel', ''],
          ['', 'ngDefaultControl', ''],
        ],
        hostBindings: function (r, o) {
          r & 1 &&
            Y('input', function (s) {
              return o._handleInput(s.target.value);
            })('blur', function () {
              return o.onTouched();
            })('compositionstart', function () {
              return o._compositionStart();
            })('compositionend', function (s) {
              return o._compositionEnd(s.target.value);
            });
        },
        standalone: !1,
        features: [tc([gT]), vr],
      });
    }
    return t;
  })();
var yT = new E(''),
  DT = new E('');
function ED(t) {
  return t != null;
}
function CD(t) {
  return Sn(t) ? ie(t) : t;
}
function bD(t) {
  let e = {};
  return (
    t.forEach((n) => {
      e = n != null ? m(m({}, e), n) : e;
    }),
    Object.keys(e).length === 0 ? null : e
  );
}
function wD(t, e) {
  return e.map((n) => n(t));
}
function _T(t) {
  return !t.validate;
}
function ID(t) {
  return t.map((e) => (_T(e) ? e : (n) => e.validate(n)));
}
function ET(t) {
  if (!t) return null;
  let e = t.filter(ED);
  return e.length == 0
    ? null
    : function (n) {
        return bD(wD(n, e));
      };
}
function SD(t) {
  return t != null ? ET(ID(t)) : null;
}
function CT(t) {
  if (!t) return null;
  let e = t.filter(ED);
  return e.length == 0
    ? null
    : function (n) {
        let r = wD(n, e).map(CD);
        return Wl(r).pipe(q(bD));
      };
}
function TD(t) {
  return t != null ? CT(ID(t)) : null;
}
function fD(t, e) {
  return t === null ? [e] : Array.isArray(t) ? [...t, e] : [t, e];
}
function bT(t) {
  return t._rawValidators;
}
function wT(t) {
  return t._rawAsyncValidators;
}
function bh(t) {
  return t ? (Array.isArray(t) ? t : [t]) : [];
}
function El(t, e) {
  return Array.isArray(t) ? t.includes(e) : t === e;
}
function hD(t, e) {
  let n = bh(e);
  return (
    bh(t).forEach((o) => {
      El(n, o) || n.push(o);
    }),
    n
  );
}
function pD(t, e) {
  return bh(e).filter((n) => !El(t, n));
}
var Cl = class {
    get value() {
      return this.control ? this.control.value : null;
    }
    get valid() {
      return this.control ? this.control.valid : null;
    }
    get invalid() {
      return this.control ? this.control.invalid : null;
    }
    get pending() {
      return this.control ? this.control.pending : null;
    }
    get disabled() {
      return this.control ? this.control.disabled : null;
    }
    get enabled() {
      return this.control ? this.control.enabled : null;
    }
    get errors() {
      return this.control ? this.control.errors : null;
    }
    get pristine() {
      return this.control ? this.control.pristine : null;
    }
    get dirty() {
      return this.control ? this.control.dirty : null;
    }
    get touched() {
      return this.control ? this.control.touched : null;
    }
    get status() {
      return this.control ? this.control.status : null;
    }
    get untouched() {
      return this.control ? this.control.untouched : null;
    }
    get statusChanges() {
      return this.control ? this.control.statusChanges : null;
    }
    get valueChanges() {
      return this.control ? this.control.valueChanges : null;
    }
    get path() {
      return null;
    }
    _composedValidatorFn;
    _composedAsyncValidatorFn;
    _rawValidators = [];
    _rawAsyncValidators = [];
    _setValidators(e) {
      ((this._rawValidators = e || []), (this._composedValidatorFn = SD(this._rawValidators)));
    }
    _setAsyncValidators(e) {
      ((this._rawAsyncValidators = e || []),
        (this._composedAsyncValidatorFn = TD(this._rawAsyncValidators)));
    }
    get validator() {
      return this._composedValidatorFn || null;
    }
    get asyncValidator() {
      return this._composedAsyncValidatorFn || null;
    }
    _onDestroyCallbacks = [];
    _registerOnDestroy(e) {
      this._onDestroyCallbacks.push(e);
    }
    _invokeOnDestroyCallbacks() {
      (this._onDestroyCallbacks.forEach((e) => e()), (this._onDestroyCallbacks = []));
    }
    reset(e = void 0) {
      this.control?.reset(e);
    }
    hasError(e, n) {
      return this.control ? this.control.hasError(e, n) : !1;
    }
    getError(e, n) {
      return this.control ? this.control.getError(e, n) : null;
    }
  },
  wh = class extends Cl {
    name;
    get formDirective() {
      return null;
    }
    get path() {
      return null;
    }
  },
  ps = class extends Cl {
    _parent = null;
    name = null;
    valueAccessor = null;
  },
  Ih = class {
    _cd;
    constructor(e) {
      this._cd = e;
    }
    get isTouched() {
      return (this._cd?.control?._touched?.(), !!this._cd?.control?.touched);
    }
    get isUntouched() {
      return !!this._cd?.control?.untouched;
    }
    get isPristine() {
      return (this._cd?.control?._pristine?.(), !!this._cd?.control?.pristine);
    }
    get isDirty() {
      return !!this._cd?.control?.dirty;
    }
    get isValid() {
      return (this._cd?.control?._status?.(), !!this._cd?.control?.valid);
    }
    get isInvalid() {
      return !!this._cd?.control?.invalid;
    }
    get isPending() {
      return !!this._cd?.control?.pending;
    }
    get isSubmitted() {
      return (this._cd?._submitted?.(), !!this._cd?.submitted);
    }
  };
var MD = (() => {
  class t extends Ih {
    constructor(n) {
      super(n);
    }
    static ɵfac = function (r) {
      return new (r || t)(j(ps, 2));
    };
    static ɵdir = Re({
      type: t,
      selectors: [
        ['', 'formControlName', ''],
        ['', 'ngModel', ''],
        ['', 'formControl', ''],
      ],
      hostVars: 14,
      hostBindings: function (r, o) {
        r & 2 &&
          Je('ng-untouched', o.isUntouched)('ng-touched', o.isTouched)('ng-pristine', o.isPristine)(
            'ng-dirty',
            o.isDirty,
          )('ng-valid', o.isValid)('ng-invalid', o.isInvalid)('ng-pending', o.isPending);
      },
      standalone: !1,
      features: [vr],
    });
  }
  return t;
})();
var us = 'VALID',
  _l = 'INVALID',
  Oo = 'PENDING',
  ds = 'DISABLED',
  kr = class {},
  bl = class extends kr {
    value;
    source;
    constructor(e, n) {
      (super(), (this.value = e), (this.source = n));
    }
  },
  fs = class extends kr {
    pristine;
    source;
    constructor(e, n) {
      (super(), (this.pristine = e), (this.source = n));
    }
  },
  hs = class extends kr {
    touched;
    source;
    constructor(e, n) {
      (super(), (this.touched = e), (this.source = n));
    }
  },
  Fo = class extends kr {
    status;
    source;
    constructor(e, n) {
      (super(), (this.status = e), (this.source = n));
    }
  };
var Sh = class extends kr {
  source;
  constructor(e) {
    (super(), (this.source = e));
  }
};
function IT(t) {
  return (Il(t) ? t.validators : t) || null;
}
function ST(t) {
  return Array.isArray(t) ? SD(t) : t || null;
}
function TT(t, e) {
  return (Il(e) ? e.asyncValidators : t) || null;
}
function MT(t) {
  return Array.isArray(t) ? TD(t) : t || null;
}
function Il(t) {
  return t != null && !Array.isArray(t) && typeof t == 'object';
}
var Th = class {
  _pendingDirty = !1;
  _hasOwnPendingAsyncValidator = null;
  _pendingTouched = !1;
  _onCollectionChange = () => {};
  _updateOn;
  _parent = null;
  _asyncValidationSubscription;
  _composedValidatorFn;
  _composedAsyncValidatorFn;
  _rawValidators;
  _rawAsyncValidators;
  value;
  constructor(e, n) {
    (this._assignValidators(e), this._assignAsyncValidators(n));
  }
  get validator() {
    return this._composedValidatorFn;
  }
  set validator(e) {
    this._rawValidators = this._composedValidatorFn = e;
  }
  get asyncValidator() {
    return this._composedAsyncValidatorFn;
  }
  set asyncValidator(e) {
    this._rawAsyncValidators = this._composedAsyncValidatorFn = e;
  }
  get parent() {
    return this._parent;
  }
  get status() {
    return Q(this.statusReactive);
  }
  set status(e) {
    Q(() => this.statusReactive.set(e));
  }
  _status = Tn(() => this.statusReactive());
  statusReactive = U(void 0);
  get valid() {
    return this.status === us;
  }
  get invalid() {
    return this.status === _l;
  }
  get pending() {
    return this.status === Oo;
  }
  get disabled() {
    return this.status === ds;
  }
  get enabled() {
    return this.status !== ds;
  }
  errors;
  get pristine() {
    return Q(this.pristineReactive);
  }
  set pristine(e) {
    Q(() => this.pristineReactive.set(e));
  }
  _pristine = Tn(() => this.pristineReactive());
  pristineReactive = U(!0);
  get dirty() {
    return !this.pristine;
  }
  get touched() {
    return Q(this.touchedReactive);
  }
  set touched(e) {
    Q(() => this.touchedReactive.set(e));
  }
  _touched = Tn(() => this.touchedReactive());
  touchedReactive = U(!1);
  get untouched() {
    return !this.touched;
  }
  _events = new ne();
  events = this._events.asObservable();
  valueChanges;
  statusChanges;
  get updateOn() {
    return this._updateOn ? this._updateOn : this.parent ? this.parent.updateOn : 'change';
  }
  setValidators(e) {
    this._assignValidators(e);
  }
  setAsyncValidators(e) {
    this._assignAsyncValidators(e);
  }
  addValidators(e) {
    this.setValidators(hD(e, this._rawValidators));
  }
  addAsyncValidators(e) {
    this.setAsyncValidators(hD(e, this._rawAsyncValidators));
  }
  removeValidators(e) {
    this.setValidators(pD(e, this._rawValidators));
  }
  removeAsyncValidators(e) {
    this.setAsyncValidators(pD(e, this._rawAsyncValidators));
  }
  hasValidator(e) {
    return El(this._rawValidators, e);
  }
  hasAsyncValidator(e) {
    return El(this._rawAsyncValidators, e);
  }
  clearValidators() {
    this.validator = null;
  }
  clearAsyncValidators() {
    this.asyncValidator = null;
  }
  markAsTouched(e = {}) {
    let n = this.touched === !1;
    this.touched = !0;
    let r = e.sourceControl ?? this;
    (e.onlySelf || this._parent?.markAsTouched(O(m({}, e), { sourceControl: r })),
      n && e.emitEvent !== !1 && this._events.next(new hs(!0, r)));
  }
  markAllAsDirty(e = {}) {
    (this.markAsDirty({ onlySelf: !0, emitEvent: e.emitEvent, sourceControl: this }),
      this._forEachChild((n) => n.markAllAsDirty(e)));
  }
  markAllAsTouched(e = {}) {
    (this.markAsTouched({ onlySelf: !0, emitEvent: e.emitEvent, sourceControl: this }),
      this._forEachChild((n) => n.markAllAsTouched(e)));
  }
  markAsUntouched(e = {}) {
    let n = this.touched === !0;
    ((this.touched = !1), (this._pendingTouched = !1));
    let r = e.sourceControl ?? this;
    (this._forEachChild((o) => {
      o.markAsUntouched({ onlySelf: !0, emitEvent: e.emitEvent, sourceControl: r });
    }),
      e.onlySelf || this._parent?._updateTouched(e, r),
      n && e.emitEvent !== !1 && this._events.next(new hs(!1, r)));
  }
  markAsDirty(e = {}) {
    let n = this.pristine === !0;
    this.pristine = !1;
    let r = e.sourceControl ?? this;
    (e.onlySelf || this._parent?.markAsDirty(O(m({}, e), { sourceControl: r })),
      n && e.emitEvent !== !1 && this._events.next(new fs(!1, r)));
  }
  markAsPristine(e = {}) {
    let n = this.pristine === !1;
    ((this.pristine = !0), (this._pendingDirty = !1));
    let r = e.sourceControl ?? this;
    (this._forEachChild((o) => {
      o.markAsPristine({ onlySelf: !0, emitEvent: e.emitEvent });
    }),
      e.onlySelf || this._parent?._updatePristine(e, r),
      n && e.emitEvent !== !1 && this._events.next(new fs(!0, r)));
  }
  markAsPending(e = {}) {
    this.status = Oo;
    let n = e.sourceControl ?? this;
    (e.emitEvent !== !1 &&
      (this._events.next(new Fo(this.status, n)), this.statusChanges.emit(this.status)),
      e.onlySelf || this._parent?.markAsPending(O(m({}, e), { sourceControl: n })));
  }
  disable(e = {}) {
    let n = this._parentMarkedDirty(e.onlySelf);
    ((this.status = ds),
      (this.errors = null),
      this._forEachChild((o) => {
        o.disable(O(m({}, e), { onlySelf: !0 }));
      }),
      this._updateValue());
    let r = e.sourceControl ?? this;
    (e.emitEvent !== !1 &&
      (this._events.next(new bl(this.value, r)),
      this._events.next(new Fo(this.status, r)),
      this.valueChanges.emit(this.value),
      this.statusChanges.emit(this.status)),
      this._updateAncestors(O(m({}, e), { skipPristineCheck: n }), this),
      this._onDisabledChange.forEach((o) => o(!0)));
  }
  enable(e = {}) {
    let n = this._parentMarkedDirty(e.onlySelf);
    ((this.status = us),
      this._forEachChild((r) => {
        r.enable(O(m({}, e), { onlySelf: !0 }));
      }),
      this.updateValueAndValidity({ onlySelf: !0, emitEvent: e.emitEvent }),
      this._updateAncestors(O(m({}, e), { skipPristineCheck: n }), this),
      this._onDisabledChange.forEach((r) => r(!1)));
  }
  _updateAncestors(e, n) {
    e.onlySelf ||
      (this._parent?.updateValueAndValidity(e),
      e.skipPristineCheck || this._parent?._updatePristine({}, n),
      this._parent?._updateTouched({}, n));
  }
  setParent(e) {
    this._parent = e;
  }
  getRawValue() {
    return this.value;
  }
  updateValueAndValidity(e = {}) {
    if ((this._setInitialStatus(), this._updateValue(), this.enabled)) {
      let r = this._cancelExistingSubscription();
      ((this.errors = this._runValidator()),
        (this.status = this._calculateStatus()),
        (this.status === us || this.status === Oo) && this._runAsyncValidator(r, e.emitEvent));
    }
    let n = e.sourceControl ?? this;
    (e.emitEvent !== !1 &&
      (this._events.next(new bl(this.value, n)),
      this._events.next(new Fo(this.status, n)),
      this.valueChanges.emit(this.value),
      this.statusChanges.emit(this.status)),
      e.onlySelf || this._parent?.updateValueAndValidity(O(m({}, e), { sourceControl: n })));
  }
  _updateTreeValidity(e = { emitEvent: !0 }) {
    (this._forEachChild((n) => n._updateTreeValidity(e)),
      this.updateValueAndValidity({ onlySelf: !0, emitEvent: e.emitEvent }));
  }
  _setInitialStatus() {
    this.status = this._allControlsDisabled() ? ds : us;
  }
  _runValidator() {
    return this.validator ? this.validator(this) : null;
  }
  _runAsyncValidator(e, n) {
    if (this.asyncValidator) {
      ((this.status = Oo),
        (this._hasOwnPendingAsyncValidator = { emitEvent: n !== !1, shouldHaveEmitted: e !== !1 }));
      let r = CD(this.asyncValidator(this));
      this._asyncValidationSubscription = r.subscribe((o) => {
        ((this._hasOwnPendingAsyncValidator = null),
          this.setErrors(o, { emitEvent: n, shouldHaveEmitted: e }));
      });
    }
  }
  _cancelExistingSubscription() {
    if (this._asyncValidationSubscription) {
      this._asyncValidationSubscription.unsubscribe();
      let e =
        (this._hasOwnPendingAsyncValidator?.emitEvent ||
          this._hasOwnPendingAsyncValidator?.shouldHaveEmitted) ??
        !1;
      return ((this._hasOwnPendingAsyncValidator = null), e);
    }
    return !1;
  }
  setErrors(e, n = {}) {
    ((this.errors = e), this._updateControlsErrors(n.emitEvent !== !1, this, n.shouldHaveEmitted));
  }
  get(e) {
    let n = e;
    return n == null || (Array.isArray(n) || (n = n.split('.')), n.length === 0)
      ? null
      : n.reduce((r, o) => r && r._find(o), this);
  }
  getError(e, n) {
    let r = n ? this.get(n) : this;
    return r?.errors ? r.errors[e] : null;
  }
  hasError(e, n) {
    return !!this.getError(e, n);
  }
  get root() {
    let e = this;
    for (; e._parent;) e = e._parent;
    return e;
  }
  _updateControlsErrors(e, n, r) {
    ((this.status = this._calculateStatus()),
      e && this.statusChanges.emit(this.status),
      (e || r) && this._events.next(new Fo(this.status, n)),
      this._parent && this._parent._updateControlsErrors(e, n, r));
  }
  _initObservables() {
    ((this.valueChanges = new ue()), (this.statusChanges = new ue()));
  }
  _calculateStatus() {
    return this._allControlsDisabled()
      ? ds
      : this.errors
        ? _l
        : this._hasOwnPendingAsyncValidator || this._anyControlsHaveStatus(Oo)
          ? Oo
          : this._anyControlsHaveStatus(_l)
            ? _l
            : us;
  }
  _anyControlsHaveStatus(e) {
    return this._anyControls((n) => n.status === e);
  }
  _anyControlsDirty() {
    return this._anyControls((e) => e.dirty);
  }
  _anyControlsTouched() {
    return this._anyControls((e) => e.touched);
  }
  _updatePristine(e, n) {
    let r = !this._anyControlsDirty(),
      o = this.pristine !== r;
    ((this.pristine = r),
      e.onlySelf || this._parent?._updatePristine(e, n),
      o && this._events.next(new fs(this.pristine, n)));
  }
  _updateTouched(e = {}, n) {
    ((this.touched = this._anyControlsTouched()),
      this._events.next(new hs(this.touched, n)),
      e.onlySelf || this._parent?._updateTouched(e, n));
  }
  _onDisabledChange = [];
  _registerOnCollectionChange(e) {
    this._onCollectionChange = e;
  }
  _setUpdateStrategy(e) {
    Il(e) && e.updateOn != null && (this._updateOn = e.updateOn);
  }
  _parentMarkedDirty(e) {
    return !e && !!this._parent?.dirty && !this._parent._anyControlsDirty();
  }
  _find(e) {
    return null;
  }
  _assignValidators(e) {
    ((this._rawValidators = Array.isArray(e) ? e.slice() : e),
      (this._composedValidatorFn = ST(this._rawValidators)));
  }
  _assignAsyncValidators(e) {
    ((this._rawAsyncValidators = Array.isArray(e) ? e.slice() : e),
      (this._composedAsyncValidatorFn = MT(this._rawAsyncValidators)));
  }
};
var AD = new E('', { factory: () => Mh }),
  Mh = 'always';
function AT(t, e) {
  return [...e.path, t];
}
function NT(t, e, n = Mh) {
  (RT(t, e),
    e.valueAccessor.writeValue(t.value),
    (t.disabled || n === 'always') && e.valueAccessor.setDisabledState?.(t.disabled),
    kT(t, e),
    FT(t, e),
    OT(t, e),
    xT(t, e));
}
function gD(t, e) {
  t.forEach((n) => {
    n.registerOnValidatorChange && n.registerOnValidatorChange(e);
  });
}
function xT(t, e) {
  if (e.valueAccessor.setDisabledState) {
    let n = (r) => {
      e.valueAccessor.setDisabledState(r);
    };
    (t.registerOnDisabledChange(n),
      e._registerOnDestroy(() => {
        t._unregisterOnDisabledChange(n);
      }));
  }
}
function RT(t, e) {
  let n = bT(t);
  e.validator !== null
    ? t.setValidators(fD(n, e.validator))
    : typeof n == 'function' && t.setValidators([n]);
  let r = wT(t);
  e.asyncValidator !== null
    ? t.setAsyncValidators(fD(r, e.asyncValidator))
    : typeof r == 'function' && t.setAsyncValidators([r]);
  let o = () => t.updateValueAndValidity();
  (gD(e._rawValidators, o), gD(e._rawAsyncValidators, o));
}
function kT(t, e) {
  e.valueAccessor.registerOnChange((n) => {
    ((t._pendingValue = n),
      (t._pendingChange = !0),
      (t._pendingDirty = !0),
      t.updateOn === 'change' && ND(t, e));
  });
}
function OT(t, e) {
  e.valueAccessor.registerOnTouched(() => {
    ((t._pendingTouched = !0),
      t.updateOn === 'blur' && t._pendingChange && ND(t, e),
      t.updateOn !== 'submit' && t.markAsTouched());
  });
}
function ND(t, e) {
  (t._pendingDirty && t.markAsDirty(),
    t.setValue(t._pendingValue, { emitModelToViewChange: !1 }),
    e.viewToModelUpdate(t._pendingValue),
    (t._pendingChange = !1));
}
function FT(t, e) {
  let n = (r, o) => {
    (e.valueAccessor.writeValue(r), o && e.viewToModelUpdate(r));
  };
  (t.registerOnChange(n),
    e._registerOnDestroy(() => {
      t._unregisterOnChange(n);
    }));
}
function PT(t, e) {
  if (!t.hasOwnProperty('model')) return !1;
  let n = t.model;
  return n.isFirstChange() ? !0 : !Object.is(e, n.currentValue);
}
function LT(t) {
  return Object.getPrototypeOf(t.constructor) === pT;
}
function jT(t, e) {
  if (!e) return null;
  Array.isArray(e);
  let n, r, o;
  return (
    e.forEach((i) => {
      i.constructor === wl ? (n = i) : LT(i) ? (r = i) : (o = i);
    }),
    o || r || n || null
  );
}
function mD(t, e) {
  let n = t.indexOf(e);
  n > -1 && t.splice(n, 1);
}
function vD(t) {
  return (
    typeof t == 'object' &&
    t !== null &&
    Object.keys(t).length === 2 &&
    'value' in t &&
    'disabled' in t
  );
}
var VT = class extends Th {
  defaultValue = null;
  _onChange = [];
  _pendingValue;
  _pendingChange = !1;
  constructor(e = null, n, r) {
    (super(IT(n), TT(r, n)),
      this._applyFormState(e),
      this._setUpdateStrategy(n),
      this._initObservables(),
      this.updateValueAndValidity({ onlySelf: !0, emitEvent: !!this.asyncValidator }),
      Il(n) &&
        (n.nonNullable || n.initialValueIsDefault) &&
        (vD(e) ? (this.defaultValue = e.value) : (this.defaultValue = e)));
  }
  setValue(e, n = {}) {
    ((this.value = this._pendingValue = e),
      this._onChange.length &&
        n.emitModelToViewChange !== !1 &&
        this._onChange.forEach((r) => r(this.value, n.emitViewToModelChange !== !1)),
      this.updateValueAndValidity(n));
  }
  patchValue(e, n = {}) {
    this.setValue(e, n);
  }
  reset(e = this.defaultValue, n = {}) {
    (this._applyFormState(e),
      this.markAsPristine(n),
      this.markAsUntouched(n),
      this.setValue(this.value, n),
      n.overwriteDefaultValue && (this.defaultValue = this.value),
      (this._pendingChange = !1),
      n?.emitEvent !== !1 && this._events.next(new Sh(this)));
  }
  _updateValue() {}
  _anyControls(e) {
    return !1;
  }
  _allControlsDisabled() {
    return this.disabled;
  }
  registerOnChange(e) {
    this._onChange.push(e);
  }
  _unregisterOnChange(e) {
    mD(this._onChange, e);
  }
  registerOnDisabledChange(e) {
    this._onDisabledChange.push(e);
  }
  _unregisterOnDisabledChange(e) {
    mD(this._onDisabledChange, e);
  }
  _forEachChild(e) {}
  _syncPendingControls() {
    return this.updateOn === 'submit' &&
      (this._pendingDirty && this.markAsDirty(),
      this._pendingTouched && this.markAsTouched(),
      this._pendingChange)
      ? (this.setValue(this._pendingValue, { onlySelf: !0, emitModelToViewChange: !1 }), !0)
      : !1;
  }
  _applyFormState(e) {
    vD(e)
      ? ((this.value = this._pendingValue = e.value),
        e.disabled
          ? this.disable({ onlySelf: !0, emitEvent: !1 })
          : this.enable({ onlySelf: !0, emitEvent: !1 }))
      : (this.value = this._pendingValue = e);
  }
};
var UT = { provide: ps, useExisting: tr(() => Ah) },
  yD = Promise.resolve(),
  Ah = (() => {
    class t extends ps {
      _changeDetectorRef;
      callSetDisabledState;
      control = new VT();
      static ngAcceptInputType_isDisabled;
      _registered = !1;
      viewModel;
      name = '';
      isDisabled;
      model;
      options;
      update = new ue();
      constructor(n, r, o, i, s, a) {
        (super(),
          (this._changeDetectorRef = s),
          (this.callSetDisabledState = a),
          (this._parent = n),
          this._setValidators(r),
          this._setAsyncValidators(o),
          (this.valueAccessor = jT(this, i)));
      }
      ngOnChanges(n) {
        if ((this._checkForErrors(), !this._registered || 'name' in n)) {
          if (this._registered && (this._checkName(), this.formDirective)) {
            let r = n.name.previousValue;
            this.formDirective.removeControl({ name: r, path: this._getPath(r) });
          }
          this._setUpControl();
        }
        ('isDisabled' in n && this._updateDisabled(n),
          PT(n, this.viewModel) && (this._updateValue(this.model), (this.viewModel = this.model)));
      }
      ngOnDestroy() {
        this.formDirective?.removeControl(this);
      }
      get path() {
        return this._getPath(this.name);
      }
      get formDirective() {
        return this._parent ? this._parent.formDirective : null;
      }
      viewToModelUpdate(n) {
        ((this.viewModel = n), this.update.emit(n));
      }
      _setUpControl() {
        (this._setUpdateStrategy(),
          this._isStandalone() ? this._setUpStandalone() : this.formDirective.addControl(this),
          (this._registered = !0));
      }
      _setUpdateStrategy() {
        this.options &&
          this.options.updateOn != null &&
          (this.control._updateOn = this.options.updateOn);
      }
      _isStandalone() {
        return !this._parent || !!(this.options && this.options.standalone);
      }
      _setUpStandalone() {
        (NT(this.control, this, this.callSetDisabledState),
          this.control.updateValueAndValidity({ emitEvent: !1 }));
      }
      _checkForErrors() {
        this._checkName();
      }
      _checkName() {
        (this.options && this.options.name && (this.name = this.options.name),
          !this._isStandalone() && this.name);
      }
      _updateValue(n) {
        yD.then(() => {
          (this.control.setValue(n, { emitViewToModelChange: !1 }),
            this._changeDetectorRef?.markForCheck());
        });
      }
      _updateDisabled(n) {
        let r = n.isDisabled.currentValue,
          o = r !== 0 && lo(r);
        yD.then(() => {
          (o && !this.control.disabled
            ? this.control.disable()
            : !o && this.control.disabled && this.control.enable(),
            this._changeDetectorRef?.markForCheck());
        });
      }
      _getPath(n) {
        return this._parent ? AT(n, this._parent) : [n];
      }
      static ɵfac = function (r) {
        return new (r || t)(j(wh, 9), j(yT, 10), j(DT, 10), j(_D, 10), j(Mn, 8), j(AD, 8));
      };
      static ɵdir = Re({
        type: t,
        selectors: [['', 'ngModel', '', 3, 'formControlName', '', 3, 'formControl', '']],
        inputs: {
          name: 'name',
          isDisabled: [0, 'disabled', 'isDisabled'],
          model: [0, 'ngModel', 'model'],
          options: [0, 'ngModelOptions', 'options'],
        },
        outputs: { update: 'ngModelChange' },
        exportAs: ['ngModel'],
        standalone: !1,
        features: [tc([UT]), vr, wn],
      });
    }
    return t;
  })();
var BT = (() => {
  class t {
    static ɵfac = function (r) {
      return new (r || t)();
    };
    static ɵmod = Ot({ type: t });
    static ɵinj = mt({});
  }
  return t;
})();
var xD = (() => {
  class t {
    static withConfig(n) {
      return { ngModule: t, providers: [{ provide: AD, useValue: n.callSetDisabledState ?? Mh }] };
    }
    static ɵfac = function (r) {
      return new (r || t)();
    };
    static ɵmod = Ot({ type: t });
    static ɵinj = mt({ imports: [BT] });
  }
  return t;
})();
function $T(t, e) {
  t & 1 && (y(0, 'p', 7), S(1, 'Saved successfully.'), b());
}
var Sl = class t {
  moviesFolder = '';
  saved = !1;
  constructor() {
    let e = localStorage.getItem('moviesFolder');
    e !== null && (this.moviesFolder = e);
  }
  save() {
    (localStorage.setItem('moviesFolder', this.moviesFolder),
      (this.saved = !0),
      setTimeout(() => (this.saved = !1), 2e3));
  }
  static ɵfac = function (n) {
    return new (n || t)();
  };
  static ɵcmp = Ae({
    type: t,
    selectors: [['app-settings']],
    decls: 13,
    vars: 2,
    consts: [
      [1, 'm-6', 'text-[#00FF41]'],
      [1, 'mb-6', 'text-3xl', 'font-bold', 2, 'font-family', "'MADE Outer Sans', sans-serif"],
      [1, 'max-w-xl'],
      [1, 'mb-2', 'block', 'text-sm', 'font-bold'],
      [1, 'flex', 'gap-2'],
      [
        'type',
        'text',
        'placeholder',
        'add directory path...',
        1,
        'flex-1',
        'rounded',
        'border-2',
        'border-[#00FF41]',
        'bg-black',
        'px-3',
        'py-2',
        'text-[#00FF41]',
        'placeholder-[#00FF41]/50',
        'focus:outline-none',
        3,
        'ngModelChange',
        'ngModel',
      ],
      [
        'type',
        'button',
        1,
        'cursor-pointer',
        'rounded',
        'border-2',
        'border-[#00FF41]',
        'bg-black',
        'px-4',
        'py-2',
        'text-[#00FF41]',
        'hover:bg-[#00FF41]',
        'hover:text-black',
        3,
        'click',
      ],
      [1, 'mt-2', 'text-sm', 'text-[#008F11]'],
      [1, 'mt-4', 'text-xs', 'opacity-70'],
    ],
    template: function (n, r) {
      (n & 1 &&
        (y(0, 'div', 0)(1, 'h1', 1),
        S(2, ' SETTINGS '),
        b(),
        y(3, 'div', 2)(4, 'label', 3),
        S(5, 'MOVIES DIRECTORY'),
        b(),
        y(6, 'div', 4)(7, 'input', 5),
        ec('ngModelChange', function (i) {
          return (_f(r.moviesFolder, i) || (r.moviesFolder = i), i);
        }),
        b(),
        y(8, 'button', 6),
        Y('click', function () {
          return r.save();
        }),
        S(9, ' SAVE '),
        b()(),
        en(10, $T, 2, 0, 'p', 7),
        y(11, 'p', 8),
        S(
          12,
          ' This path is used for scanning and streaming movies. Restart the app after changing it if needed. ',
        ),
        b()()()),
        n & 2 && (N(7), Xa('ngModel', r.moviesFolder), N(3), tn(r.saved ? 10 : -1)));
    },
    dependencies: [Nn, xD, wl, MD, Ah],
    encapsulation: 2,
  });
};
var Tl = [
  { path: '', redirectTo: 'films', pathMatch: 'full' },
  { path: 'films', component: Yc },
  { path: 'film/:id', component: ko },
  { path: 'series', component: Qc },
  { path: 'series/:id', component: ko },
  { path: 'anime', component: Dl },
  { path: 'anime/:id', component: ko },
  { path: 'settings', component: Sl },
  { path: '**', redirectTo: 'films' },
];
var RD = { providers: [ed(), os(Tl), Zf(Yf())] };
var zT = () => ['/settings'],
  GT = () => ['/films'],
  WT = () => ['/series'],
  qT = () => ['/anime'],
  Ml = class t {
    sidebarOpen = !1;
    profileOpen = !1;
    toggleSidebar() {
      this.sidebarOpen = !this.sidebarOpen;
    }
    toggleProfile() {
      this.profileOpen = !this.profileOpen;
    }
    title = U('frame');
    static ɵfac = function (n) {
      return new (n || t)();
    };
    static ɵcmp = Ae({
      type: t,
      selectors: [['app-root']],
      decls: 47,
      vars: 16,
      consts: [
        ['searchInput', ''],
        [1, 'flex', 'h-screen', 'flex-col', 'bg-black', 2, 'font-family', 'PP Fraktion Mono'],
        [1, 'flex', 'h-20', 'shrink-0', 'border-b-2', 'border-[#00FF41]', 'bg-black', 'p-4'],
        [1, 'flex', 'items-center'],
        [
          1,
          'flex',
          'aspect-square',
          'w-max',
          'cursor-pointer',
          'justify-center',
          'rounded-lg',
          'border-2',
          'border-[#00FF41]',
          'bg-black',
          'p-2.25',
          'text-center',
          'text-[#00FF41]',
          'hover:bg-[#00FF41]',
          'hover:text-black',
          3,
          'click',
        ],
        [
          'xmlns',
          'http://www.w3.org/2000/svg',
          'fill',
          'none',
          'viewBox',
          '0 0 24 24',
          'stroke-width',
          '2',
          'stroke',
          'currentColor',
          1,
          'size-6',
        ],
        [
          'stroke-linecap',
          'round',
          'stroke-linejoin',
          'round',
          'd',
          'M3.75 5.25h16.5m-16.5 4.5h16.5m-16.5 4.5h16.5m-16.5 4.5h16.5',
        ],
        [1, 'flex', 'items-center', 'justify-center'],
        [
          1,
          'ml-10',
          'text-3xl',
          'font-bold',
          'text-[#00FF41]',
          2,
          'font-family',
          "'Ivy Presto', sans-serif",
        ],
        [1, 'absolute', 'left-1/2', 'w-full', 'max-w-xl', '-translate-x-1/2'],
        [1, 'flex', 'rounded-lg', 'border-2', 'border-[#00FF41]', 'bg-black', 'px-3', 'py-1.75'],
        ['type', 'submit', 1, 'me-3', 'cursor-pointer', 'text-[#00FF41]'],
        [
          'xmlns',
          'http://www.w3.org/2000/svg',
          'viewBox',
          '0 0 24 24',
          'fill',
          'currentColor',
          1,
          'size-6',
        ],
        [
          'fill-rule',
          'evenodd',
          'd',
          'M10.5 3.75a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5ZM2.25 10.5a8.25 8.25 0 1 1 14.59 5.28l4.69 4.69a.75.75 0 1 1-1.06 1.06l-4.69-4.69A8.25 8.25 0 0 1 2.25 10.5Z',
          'clip-rule',
          'evenodd',
        ],
        [
          'type',
          'text',
          'placeholder',
          'search for a film or series...',
          1,
          'w-full',
          'text-xl',
          'font-light',
          'tracking-tight',
          'text-[#00FF41]',
          'placeholder-[#00FF41]',
          'focus:outline-none',
        ],
        [
          1,
          'ml-auto',
          'flex',
          'aspect-square',
          'cursor-pointer',
          'items-center',
          'justify-center',
          'rounded-full',
          'border-2',
          'border-[#00FF41]',
          'bg-black',
          'p-2',
          'text-center',
          'text-[#00FF41]',
          'hover:bg-[#00FF41]',
          'hover:text-black',
          3,
          'routerLink',
        ],
        [
          'fill-rule',
          'evenodd',
          'd',
          'M11.078 2.25c-.917 0-1.699.663-1.85 1.567L9.05 4.889c-.02.12-.115.26-.297.348a7.493 7.493 0 0 0-.986.57c-.166.115-.334.126-.45.083L6.3 5.508a1.875 1.875 0 0 0-2.282.819l-.922 1.597a1.875 1.875 0 0 0 .432 2.385l.84.692c.095.078.17.229.154.43a7.598 7.598 0 0 0 0 1.139c.015.2-.059.352-.153.43l-.841.692a1.875 1.875 0 0 0-.432 2.385l.922 1.597a1.875 1.875 0 0 0 2.282.818l1.019-.382c.115-.043.283-.031.45.082.312.214.641.405.985.57.182.088.277.228.297.35l.178 1.071c.151.904.933 1.567 1.85 1.567h1.844c.916 0 1.699-.663 1.85-1.567l.178-1.072c.02-.12.114-.26.297-.349.344-.165.673-.356.985-.57.167-.114.335-.125.45-.082l1.02.382a1.875 1.875 0 0 0 2.28-.819l.923-1.597a1.875 1.875 0 0 0-.432-2.385l-.84-.692c-.095-.078-.17-.229-.154-.43a7.614 7.614 0 0 0 0-1.139c-.016-.2.059-.352.153-.43l.84-.692c.708-.582.891-1.59.433-2.385l-.922-1.597a1.875 1.875 0 0 0-2.282-.818l-1.02.382c-.114.043-.282.031-.449-.083a7.49 7.49 0 0 0-.985-.57c-.183-.087-.277-.227-.297-.348l-.179-1.072a1.875 1.875 0 0 0-1.85-1.567h-1.843ZM12 15.75a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5Z',
          'clip-rule',
          'evenodd',
        ],
        [
          1,
          'ml-4',
          'flex',
          'aspect-square',
          'cursor-pointer',
          'justify-center',
          'rounded-full',
          'border-2',
          'border-[#00FF41]',
          'p-2',
          'text-center',
          'text-[#00FF41]',
          3,
          'click',
        ],
        [
          'fill-rule',
          'evenodd',
          'd',
          'M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z',
          'clip-rule',
          'evenodd',
        ],
        [1, 'flex', 'flex-1', 'overflow-hidden'],
        [
          1,
          'overflow-hidden',
          'shadow-[inset_-2px_0_0_#00FF41]',
          'transition-all',
          'duration-300',
          'ease-in-out',
        ],
        [
          1,
          'm-4',
          'flex',
          'flex-col',
          'gap-4',
          'bg-black',
          'text-3xl',
          'font-bold',
          2,
          'font-family',
          "'MADE Outer Sans', sans-serif",
        ],
        [
          1,
          'pl-2',
          'text-xl',
          'font-normal',
          'text-[#00FF41]',
          2,
          'font-family',
          "'Ivy Presto', serif",
        ],
        ['appScramble', '', 1, 'w-full'],
        [
          1,
          'scramble-target',
          'flex',
          'cursor-pointer',
          'rounded-lg',
          'border-2',
          'border-[#00FF41]',
          'bg-black',
          'py-1',
          'pl-2',
          'text-left',
          'text-[#00FF41]',
          'hover:bg-[#00FF41]',
          'hover:text-black',
          3,
          'routerLink',
        ],
        [
          'appScramble',
          '',
          1,
          'scramble-target',
          'flex',
          'cursor-pointer',
          'rounded-lg',
          'border-2',
          'border-[#00FF41]',
          'bg-black',
          'py-1',
          'pl-2',
          'text-left',
          'text-[#00FF41]',
          'hover:bg-[#00FF41]',
          'hover:text-black',
          3,
          'routerLink',
        ],
        [
          1,
          'absolute',
          'right-0',
          'z-10',
          'flex',
          'w-max',
          'cursor-pointer',
          'flex-col',
          'overflow-hidden',
          'rounded-b-lg',
          'bg-black',
          'text-2xl',
          'shadow-[inset_2px_-2px_0_#00FF41,inset_-2px_-2px_0_#00FF41]',
          'transition-all',
          'duration-300',
          'ease-in-out',
          2,
          'font-family',
          "'MADE Outer Sans', sans-serif",
        ],
        [1, 'p-2', 'text-[#00FF41]', 'hover:bg-[#00FF41]', 'hover:text-black'],
        [1, 'flex-1', 'scrollbar-none', 'overflow-y-auto'],
      ],
      template: function (n, r) {
        (n & 1 &&
          (y(0, 'div', 1)(1, 'div', 2)(2, 'div', 3)(3, 'button', 4),
          Y('click', function () {
            return r.toggleSidebar();
          }),
          Pe(),
          y(4, 'svg', 5),
          ce(5, 'path', 6),
          b()(),
          Le(),
          y(6, 'div', 7)(7, 'h1', 8),
          S(8, ' PROJECT FILMS '),
          b()()(),
          y(9, 'div', 9)(10, 'form', 10)(11, 'button', 11),
          Pe(),
          y(12, 'svg', 12),
          ce(13, 'path', 13),
          b()(),
          Le(),
          ce(14, 'input', 14, 0),
          b()(),
          y(16, 'button', 15),
          Pe(),
          y(17, 'svg', 12),
          ce(18, 'path', 16),
          b()(),
          Le(),
          y(19, 'button', 17),
          Y('click', function () {
            return r.toggleProfile();
          }),
          Pe(),
          y(20, 'svg', 12),
          ce(21, 'path', 18),
          b()()(),
          Le(),
          y(22, 'div', 19)(23, 'div', 20)(24, 'div', 21)(25, 'span', 22),
          S(26, 'MENU'),
          b(),
          y(27, 'div', 23)(28, 'div', 24),
          S(29, ' FILMS '),
          b()(),
          y(30, 'div', 23)(31, 'div', 24),
          S(32, ' SERIES '),
          b()(),
          y(33, 'div', 23)(34, 'div', 25),
          S(35, ' ANIME '),
          b()()()(),
          y(36, 'div', 26)(37, 'div', 27),
          S(38, 'VIEW PROFILE'),
          b(),
          y(39, 'div', 27),
          S(40, 'ACCOUNT SETTINGS'),
          b(),
          y(41, 'div', 27),
          S(42, 'SWITCH USER'),
          b(),
          y(43, 'div', 27),
          S(44, 'SIGN OUT'),
          b()(),
          y(45, 'main', 28),
          ce(46, 'router-outlet'),
          b()()()),
          n & 2 &&
            (N(16),
            ae('routerLink', co(12, zT)),
            N(7),
            Je('w-0', !r.sidebarOpen)('w-64', r.sidebarOpen),
            N(5),
            ae('routerLink', co(13, GT)),
            N(3),
            ae('routerLink', co(14, WT)),
            N(3),
            ae('routerLink', co(15, qT)),
            N(2),
            Je('h-0', !r.profileOpen)('h-[194px]', r.profileOpen)));
      },
      dependencies: [Ao, ts, Fn],
      encapsulation: 2,
    });
  };
Bf(Ml, { providers: [os(Tl), ...RD.providers] }).catch((t) => console.error(t));
