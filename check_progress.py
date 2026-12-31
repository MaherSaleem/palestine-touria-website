"""Expected effect of refreshSavedItems on a copy of a historical attempt."""
def refreshed_attempt(attempt,bank):
    for i,item in enumerate(attempt.get('items',[])):
        if item['i']<0:
            continue
        current=bank[item['id']]
        # The position and lesson explanation may change, never the question or answers.
        assert all(current[k]==item[k] for k in ('id','source','i'))
        assert current['q'][3:]==item['q'][3:]
        attempt['items'][i]=current
