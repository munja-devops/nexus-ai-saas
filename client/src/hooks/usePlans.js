import { useEffect, useState } from 'react';
import { subscriptionAPI } from '../utils/api';
import { FALLBACK_PLANS } from '../utils/constants';

export default function usePlans() {
  const [plans, setPlans] = useState(FALLBACK_PLANS);
  useEffect(() => {
    let alive = true;
    subscriptionAPI.getPlans().then((r) => alive && setPlans(r.data.plans)).catch(() => {});
    return () => { alive = false; };
  }, []);
  return plans;
}
