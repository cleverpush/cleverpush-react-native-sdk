import { NativeModules, NativeEventEmitter, NetInfo } from 'react-native';
import invariant from 'invariant';

const RNCleverPush = NativeModules.CleverPush;

const eventBroadcastNames = [
  'CleverPush-notificationReceived',
  'CleverPush-notificationOpened',
  'CleverPush-appBannerOpened',
  'CleverPush-subscribed'
];

var CleverPushEventEmitter;

var _eventNames = ['received', 'opened', 'appBannerOpened', 'subscribed'];

var _notificationHandler = new Map();
var _notificationCache = new Map();
var _listeners = [];
var _notificationBehaviorHandler = null;

function normalizeNotificationBehavior(behavior) {
  var result = {};

  if (!behavior || typeof behavior !== 'object') {
    return result;
  }

  if (typeof behavior.shouldShowBanner === 'boolean') {
    result.shouldShowBanner = behavior.shouldShowBanner;
  }
  if (typeof behavior.shouldShowAlert === 'boolean') {
    result.shouldShowAlert = behavior.shouldShowAlert;
  }
  if (typeof behavior.shouldPlaySound === 'boolean') {
    result.shouldPlaySound = behavior.shouldPlaySound;
  }
  if (typeof behavior.shouldSetBadge === 'boolean') {
    result.shouldSetBadge = behavior.shouldSetBadge;
  }

  return result;
}

function handleNotificationBehaviorRequest(request) {
  if (!request || !request.id || RNCleverPush == null) {
    return;
  }

  var handler = _notificationBehaviorHandler;
  if (!handler || typeof handler.handleNotification !== 'function') {
    RNCleverPush.setNotificationBehavior(request.id, null);
    return;
  }

  Promise.resolve()
    .then(function () {
      return handler.handleNotification(request);
    })
    .then(function (behavior) {
      RNCleverPush.setNotificationBehavior(request.id, normalizeNotificationBehavior(behavior));
    })
    .catch(function () {
      RNCleverPush.setNotificationBehavior(request.id, null);
    });
}

if (RNCleverPush != null) {
  CleverPushEventEmitter = new NativeEventEmitter(RNCleverPush);

  CleverPushEventEmitter.addListener('CleverPush-notificationBehavior', handleNotificationBehaviorRequest);

  for (var i = 0; i < eventBroadcastNames.length; i++) {
    var eventBroadcastName = eventBroadcastNames[i];
    var eventName = _eventNames[i];

    _listeners[eventName] = handleEventBroadcast(eventName, eventBroadcastName)
  }
}

function handleEventBroadcast(type, broadcast) {
  return CleverPushEventEmitter.addListener(
    broadcast, (notification) => {
      var handler = _notificationHandler.get(type);

      if (handler) {
        handler(notification);
      } else {
        _notificationCache.set(type, notification);
      }
    }
  );
}

function checkIfInitialized() {
  return RNCleverPush != null;
}

export default class CleverPush {
  static addEventListener(type, handler) {
    if (!checkIfInitialized()) return;

    invariant(
      type === 'received' || type === 'opened' || type === 'subscribed' || type === 'appBannerOpened',
      'CleverPush only supports `received`, `opened`, `appBannerOpened`, and `subscribed` events'
    );

    _notificationHandler.set(type, handler);

    var cache = _notificationCache.get(type);
    if (handler && cache) {
      handler(cache);
      _notificationCache.delete(type);
    }
  }

  static removeEventListener(type, handler) {
    if (!checkIfInitialized()) return;

    invariant(
      type === 'received' || type === 'opened' || type === 'subscribed' || type === 'appBannerOpened',
      'CleverPush only supports `received`, `opened`, `appBannerOpened`, and `subscribed` events'
    );

    _notificationHandler.delete(type);
  }

  static clearListeners() {
    if (!checkIfInitialized()) return;

    for (var i = 0; i < _eventNames.length; i++) {
      _listeners[_eventNames].remove();
    }
  }

  static init(channelId, options) {
    RNCleverPush.init(Object.assign({ channelId }, options));
  }

  static getAvailableTags(callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.getAvailableTags(callback);
  }

  static getAvailableTopics(callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.getAvailableTopics(callback);
  }

  static getAvailableAttributes(callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.getAvailableAttributes(callback);
  }

  static addSubscriptionTag(tagId) {
    if (!checkIfInitialized()) return;

    RNCleverPush.addSubscriptionTag(tagId);
  }

  static removeSubscriptionTag(tagId) {
    if (!checkIfInitialized()) return;

    RNCleverPush.removeSubscriptionTag(tagId);
  }

  static getSubscriptionTags(callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.getSubscriptionTags(callback);
  }

  static hasSubscriptionTag(tagId, callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.hasSubscriptionTag(tagId, callback);
  }

  static getSubscriptionTopics(callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.getSubscriptionTopics(callback);
  }

  static setSubscriptionTopics(topicIds, callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.setSubscriptionTopics(topicIds, typeof callback === 'function' ? callback : () => {});
  }

  static addSubscriptionTopic(topicId) {
    if (!checkIfInitialized()) return;

    RNCleverPush.addSubscriptionTopic(topicId);
  }

  static removeSubscriptionTopic(topicId) {
    if (!checkIfInitialized()) return;

    RNCleverPush.removeSubscriptionTopic(topicId);
  }

  static getSubscriptionAttributes(callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.getSubscriptionAttributes(callback);
  }

  static getSubscriptionAttribute(attributeId, callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.getSubscriptionAttribute(attributeId, callback);
  }

  static setSubscriptionAttribute(attributeId, value) {
    if (!checkIfInitialized()) return;

    RNCleverPush.setSubscriptionAttribute(attributeId, value);
  }

  static setSubscriptionLanguage(value) {
    if (!checkIfInitialized()) return;

    RNCleverPush.setSubscriptionLanguage(value);
  }

  static setSubscriptionCountry(value) {
    if (!checkIfInitialized()) return;

    RNCleverPush.setSubscriptionCountry(value);
  }

  static trackNotificationDelivered(notificationId) {
    if (!checkIfInitialized()) return;

    RNCleverPush.trackNotificationDelivered(notificationId);
  }

  static trackNotificationClicked(notificationId) {
    if (!checkIfInitialized()) return;

    RNCleverPush.trackNotificationClicked(notificationId);
  }
  
  static isSubscribed(callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.isSubscribed(callback);
  }

  static getSubscriptionId(callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.getSubscriptionId(callback);
  }

  static subscribe() {
    if (!checkIfInitialized()) return;

    RNCleverPush.subscribe();
  }

  static unsubscribe() {
    if (!checkIfInitialized()) return;

    RNCleverPush.unsubscribe();
  }

  static areNotificationsEnabled(callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.areNotificationsEnabled(callback);
  }

  static showTopicsDialog() {
    if (!checkIfInitialized()) return;

    RNCleverPush.showTopicsDialog();
  }

  static enableDevelopmentMode() {
    if (!checkIfInitialized()) return;

    RNCleverPush.enableDevelopmentMode();
  }

  static getNotifications(callback) {
    if (!checkIfInitialized()) return;

    return RNCleverPush.getNotifications(callback);
  }

  static showAppBanners(callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.showAppBanners(callback);
  }

  static requestLocationPermission() {
    if (!checkIfInitialized()) return;

    RNCleverPush.requestLocationPermission();
  }

  static trackPageView(url, params) {
    if (!checkIfInitialized()) return;

    RNCleverPush.trackPageView(url, params);
  }

  static trackEvent(url, properties) {
    if (!checkIfInitialized()) return;

    RNCleverPush.trackEvent(url, properties);
  }

  static setAutoResubscribe(autoResubscribe) {
    if (!checkIfInitialized()) return;

    RNCleverPush.setAutoResubscribe(autoResubscribe);
  }

  static setShowNotificationsInForeground(show) {
    if (!checkIfInitialized()) return;

    RNCleverPush.setShowNotificationsInForeground(show);
  }

  static setNotificationHandler(handler) {
    if (!checkIfInitialized()) return;

    _notificationBehaviorHandler = handler;
    var enabled = !!(handler && typeof handler.handleNotification === 'function');
    RNCleverPush.setNotificationHandlerEnabled(enabled);
  }

  // iOS only
  static setAutoClearBadge(autoClear) {
    if (!checkIfInitialized()) return;

    RNCleverPush.setAutoClearBadge(autoClear);
  }

  // iOS only
  static setIncrementBadge(increment) {
    if (!checkIfInitialized()) return;

    RNCleverPush.setIncrementBadge(increment);
  }

  static setBadgeCount(count) {
    if (!checkIfInitialized()) return;

    RNCleverPush.setBadgeCount(count);
  }

  static getBadgeCount(callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.getBadgeCount(callback);
  }

  static clearNotificationsFromNotificationCenter() {
    if (!checkIfInitialized()) return;

    RNCleverPush.clearNotificationsFromNotificationCenter();
  }

  static removeNotification(notificationId, removeFromNotificationCenter = false) {
    if (!checkIfInitialized()) return;

    if (removeFromNotificationCenter) {
      RNCleverPush.removeNotificationWithCenter(notificationId, removeFromNotificationCenter);
    } else {
      RNCleverPush.removeNotification(notificationId);
    }
  }

  static enableAppBanners() {
    if (!checkIfInitialized()) return;

    RNCleverPush.enableAppBanners();
  }

  static disableAppBanners() {
    if (!checkIfInitialized()) return;

    RNCleverPush.disableAppBanners();
  }

  static getDeviceToken(callback) {
    if (!checkIfInitialized()) return;

    RNCleverPush.getDeviceToken(callback);
  }

  static removeAllNotifications() {
      if (!checkIfInitialized()) return;

      RNCleverPush.removeAllNotifications();
    }

}
