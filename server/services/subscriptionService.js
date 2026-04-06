import Subscription from '../models/Subscription.js';
import User from '../models/User.js';

export const toggleSubscription = async (subscriberId, channelId) => {
  if (subscriberId.toString() === channelId.toString()) {
    throw { status: 400, message: '본인 채널은 구독할 수 없습니다.' };
  }

  const channel = await User.findById(channelId);
  if (!channel) {
    throw { status: 404, message: '채널을 찾을 수 없습니다.' };
  }

  const existing = await Subscription.findOne({
    subscriber: subscriberId,
    channel: channelId,
  });

  if (existing) {
    await existing.deleteOne();
    await User.findByIdAndUpdate(channelId, { $inc: { subscribers: -1 } });
    return { subscribed: false };
  } else {
    await Subscription.create({ subscriber: subscriberId, channel: channelId });
    await User.findByIdAndUpdate(channelId, { $inc: { subscribers: 1 } });
    return { subscribed: true };
  }
};

export const getMySubscriptions = async (subscriberId) => {
  const subs = await Subscription.find({ subscriber: subscriberId })
    .populate('channel', 'nickname profileImage subscribers')
    .sort({ createdAt: -1 });
  return subs.map((s) => s.channel);
};

export const getSubscriptionStatus = async (subscriberId, channelId) => {
  const existing = await Subscription.findOne({
    subscriber: subscriberId,
    channel: channelId,
  });
  return { subscribed: !!existing };
};
